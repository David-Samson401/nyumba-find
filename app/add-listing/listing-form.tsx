'use client'

import { useActionState, useEffect, useRef, useState, useTransition } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { supabase } from '@/app/lib/supabase/client'
import { compressImage } from '@/lib/compressImage'
import { useAuth } from '@/app/components/auth-provider'
import { createListing, type ListingFormState } from './actions'

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_FILES = 5
const MAX_BYTES = 5 * 1024 * 1024 // 5 MB
const ACCEPTED_MIME = ['image/jpeg', 'image/png', 'image/webp']
const ACCEPTED_ATTR = ACCEPTED_MIME.join(',')

// ─── Types ────────────────────────────────────────────────────────────────────

type Preview = {
  file: File
  /** blob: URL for display — must be revoked when no longer needed */
  objectUrl: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatMB(bytes: number) {
  return (bytes / (1024 * 1024)).toFixed(1)
}

const BUCKET = 'listing-images' // must match your Supabase bucket name exactly
const PUBLIC_URL_INFIX = '/storage/v1/object/public/'

/**
 * Upload an array of files to the "listing-images" Supabase Storage bucket.
 * Files are uploaded sequentially so we can report per-file progress.
 *
 * Throws with a human-readable message on:
 *   - Storage upload failure
 *   - A malformed public URL (missing file path after /public/)
 */
async function uploadToStorage(
  files: (File | Blob)[],
  onFileComplete: (completedCount: number) => void
): Promise<string[]> {
  const urls: string[] = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]

    const isFile = file instanceof File
    const rawExt = isFile && file.name.includes('.')
      ? file.name.split('.').pop()!.toLowerCase()
      : null
    const ext = rawExt && rawExt.length > 0 && rawExt.length <= 5 ? rawExt : 'jpg'
    const contentType = isFile ? file.type : 'image/jpeg'

    const fileName = `${crypto.randomUUID()}.${ext}`
    const filePath = `listings/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, file, { contentType, cacheControl: '3600' })

    if (uploadError) {
      throw new Error(`Upload failed for image ${i + 1}: ${uploadError.message}`)
    }

    // ── Get & validate public URL ────────────────────────────────────────────
    // getPublicUrl is synchronous — it constructs the URL locally without a
    // network call. We validate the result to catch any edge-case truncation
    // before the URL is written to the database.
    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filePath)
    const publicUrl = urlData?.publicUrl ?? ''

    console.log('Generated URL:', publicUrl, '| filePath:', filePath)

    // A well-formed URL must contain the infix AND end with the full file path
    // (including the listings/ prefix). If either check fails the Supabase
    // client returned a root-level URL — likely because filePath was somehow
    // empty or the bucket doesn't exist.
    if (
      !publicUrl.includes(PUBLIC_URL_INFIX) ||
      !publicUrl.endsWith(filePath)
    ) {
      throw new Error(
        `Malformed public URL for image ${i + 1}: received "${publicUrl}". ` +
          `Verify that the "${BUCKET}" bucket exists and is set to Public in Supabase Storage.`
      )
    }

    urls.push(publicUrl)
    onFileComplete(i + 1)
  }

  return urls
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  )
}

/** Overlay shown on each thumbnail during upload to indicate status. */
function ThumbnailOverlay({
  status,
}: {
  status: 'done' | 'active' | 'queued' | 'idle'
}) {
  if (status === 'idle') return null

  return (
    <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40">
      {status === 'done' && (
        <svg
          className="h-6 w-6 text-white drop-shadow"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-label="Uploaded"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
            clipRule="evenodd"
          />
        </svg>
      )}
      {status === 'active' && <Spinner className="h-6 w-6 text-white" />}
      {/* queued: just the dark tint from parent bg-black/40 */}
    </div>
  )
}

// ─── Sortable thumbnail ───────────────────────────────────────────────────────

function SortableThumbnail({
  preview,
  index,
  isUploading,
  uploadDone,
  onRemove,
}: {
  preview: Preview
  index: number
  isUploading: boolean
  uploadDone: number
  onRemove: (idx: number) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: preview.objectUrl })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  let status: 'idle' | 'done' | 'active' | 'queued' = 'idle'
  if (isUploading) {
    if (index < uploadDone) status = 'done'
    else if (index === uploadDone) status = 'active'
    else status = 'queued'
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl ring-1 ring-gray-200"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={preview.objectUrl}
        alt={preview.file.name}
        className="h-full w-full object-cover"
      />

      <ThumbnailOverlay status={status} />

      {/* Cover badge on first image */}
      {index === 0 && !isUploading && (
        <div className="absolute bottom-1 left-1 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white">
          Cover
        </div>
      )}

      {/* File size badge (hidden while uploading or on cover) */}
      {!isUploading && index !== 0 && (
        <div className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] leading-tight text-white backdrop-blur-sm">
          {formatMB(preview.file.size)} MB
        </div>
      )}

      {/* Drag handle + remove row */}
      {!isUploading && (
        <>
          <button
            type="button"
            {...listeners}
            {...attributes}
            aria-label="Drag to reorder"
            className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded bg-black/50 text-white/80 transition hover:bg-black/70 cursor-grab active:cursor-grabbing"
          >
            <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M7 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM13 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onRemove(index)}
            aria-label={`Remove "${preview.file.name}"`}
            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gray-900/75 text-white shadow transition hover:bg-red-600 focus:outline-none focus:ring-1 focus:ring-red-400"
          >
            <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </>
      )}
    </li>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ListingForm() {
  const { user } = useAuth()
  // Server Action state — useActionState manages its own transition internally.
  const [state, formAction, pending] = useActionState(createListing, null)
  const [, startTransition] = useTransition()

  // Image state
  const [previews, setPreviews] = useState<Preview[]>([])
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [compressing, setCompressing] = useState(false)
  const [showDupWarning, setShowDupWarning] = useState(false)
  const forceSubmitRef = useRef(false)
  const errorRef = useRef<HTMLDivElement>(null)
  const dupWarningRef = useRef<HTMLDivElement>(null)
  const [uploadDone, setUploadDone] = useState(0) // how many files have finished

  // UI helpers
  const [isDragOver, setIsDragOver] = useState(false)
  const [formKey, setFormKey] = useState(0) // increment to reset uncontrolled fields

  const fileInputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setPreviews((prev) => {
      const oldIndex = prev.findIndex((p) => p.objectUrl === active.id)
      const newIndex = prev.findIndex((p) => p.objectUrl === over.id)
      return arrayMove(prev, oldIndex, newIndex)
    })
  }

  // Keep a ref to the latest previews so the unmount cleanup can revoke all URLs
  // even if the effect ran before the last state update.
  const latestPreviewsRef = useRef<Preview[]>([])
  useEffect(() => {
    latestPreviewsRef.current = previews
  }, [previews])

  // Revoke all blob URLs when the component unmounts.
  useEffect(() => {
    return () => {
      latestPreviewsRef.current.forEach((p) => URL.revokeObjectURL(p.objectUrl))
    }
  }, []) // empty deps: run only on unmount

  // Reset the form (fields + previews) after a successful submission.
  useEffect(() => {
    if (state?.success) {
      setFormKey((k) => k + 1) // remounts the <form>, clearing uncontrolled inputs
      setPreviews((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.objectUrl))
        return []
      })
      setUploadError(null)
      setUploadDone(0)
      forceSubmitRef.current = false
    }
  }, [state])

  // Show duplicate warning when server returns DUPLICATE_DETECTED
  useEffect(() => {
    if (state?.message === 'DUPLICATE_DETECTED' && state.duplicates?.length) {
      setShowDupWarning(true)
    }
  }, [state])

  // Scroll to error on submission failure
  useEffect(() => {
    if (state && !state.success && state.message !== 'DUPLICATE_DETECTED') {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [state])

  // Scroll to duplicate warning when it appears
  useEffect(() => {
    if (showDupWarning) {
      dupWarningRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [showDupWarning])

  // ── File validation & preview creation ─────────────────────────────────────

  function addFiles(incoming: File[]) {
    const errors: string[] = []
    const toAdd: Preview[] = []

    for (const file of incoming) {
      // Type check
      if (!ACCEPTED_MIME.includes(file.type)) {
        errors.push(`"${file.name}" — unsupported type (only JPEG, PNG, WebP).`)
        continue
      }
      // Size check
      if (file.size > MAX_BYTES) {
        errors.push(`"${file.name}" is ${formatMB(file.size)} MB — exceeds the 5 MB limit.`)
        continue
      }
      // Count check (against current + already-validated batch)
      if (previews.length + toAdd.length >= MAX_FILES) {
        errors.push(`Max ${MAX_FILES} photos allowed — remaining files were skipped.`)
        break
      }
      toAdd.push({ file, objectUrl: URL.createObjectURL(file) })
    }

    // Surface only the first (most actionable) error to keep UI clean.
    setUploadError(errors[0] ?? null)
    if (toAdd.length) setPreviews((prev) => [...prev, ...toAdd])
  }

  function removePreview(idx: number) {
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[idx].objectUrl)
      return prev.filter((_, i) => i !== idx)
    })
    // Clear any stale image error when the user acts.
    setUploadError(null)
  }

  // ── Form submission ─────────────────────────────────────────────────────────

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setUploadError(null)

    // Capture all named form fields before any async work.
    const formData = new FormData(e.currentTarget)
    let imageUrls: string[] = []

    if (previews.length > 0) {
      setCompressing(true)
      setIsUploading(true)
      setUploadDone(0)

      try {
        // Compress images before upload
        const compressedBlobs = await Promise.all(
          previews.map((p) => compressImage(p.file))
        )
        setCompressing(false)
        imageUrls = await uploadToStorage(compressedBlobs, setUploadDone)
      } catch (err) {
        setCompressing(false)
        // Upload failed — show error but keep form data intact so the user
        // can retry without re-filling the text fields.
        setIsUploading(false)
        setUploadError(
          err instanceof Error
            ? err.message
            : 'Image upload failed. Please check your connection and try again.'
        )
        return
      }

      setIsUploading(false)
    }

    // Append the resolved public URLs as a JSON array before dispatching.
    formData.append('images', JSON.stringify(imageUrls))
    if (forceSubmitRef.current) {
      formData.append('_skipDuplicateCheck', 'true')
    }
    // Pass access token for server-side auth
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.access_token) {
      formData.append('_accessToken', session.access_token)
    }

    // formAction (from useActionState) handles its own startTransition internally.
    startTransition(() => {
      formAction(formData)
    })
  }

  // ── Derived state ───────────────────────────────────────────────────────────

  const isBusy = isUploading || pending
  const atLimit = previews.length >= MAX_FILES

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg">

        {/* ── Page header ── */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Add a Listing
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Post your property on{' '}
            <span className="font-semibold text-blue-600">NyumbaFind</span>
          </p>
        </div>

        {/* ── Server Action feedback banner ── */}
        {state && state.message !== 'DUPLICATE_DETECTED' && (
          <div
            ref={errorRef}
            role="alert"
            className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              state.success
                ? 'border-green-200 bg-green-50 text-green-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            <span className="mt-0.5 shrink-0 text-base">
              {state.success ? '✅' : '⚠️'}
            </span>
            <span>{state.message}</span>
          </div>
        )}

        {/* ── Duplicate listing warning ── */}
        {showDupWarning && state?.duplicates && (
          <div ref={dupWarningRef} className="relative z-20 mb-6 rounded-2xl bg-amber-50 p-6 ring-1 ring-amber-200">
            <div className="flex items-start gap-3">
              <span className="text-2xl">⚠️</span>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-amber-900">Similar listing found</h3>
                <p className="mt-1 text-sm text-amber-700">
                  You already have a similar listing in this location. Posting a duplicate may confuse tenants.
                </p>
                <div className="mt-3 space-y-1.5">
                  {state.duplicates.map((d) => (
                    <div key={d.id} className="rounded-lg bg-white/60 px-3 py-2 text-sm">
                      <p className="font-medium text-gray-900">{d.title}</p>
                      <p className="text-xs text-gray-400">Posted {new Date(d.created_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowDupWarning(false)}
                    className="rounded-xl border border-amber-300 px-4 py-2 text-sm font-medium text-amber-800 transition hover:bg-amber-100"
                  >
                    Edit listing
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowDupWarning(false); forceSubmitRef.current = true; formRef.current?.requestSubmit(); }}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    Post anyway
                  </button>
                </div>
              </div>
              <button
                onClick={() => setShowDupWarning(false)}
                className="shrink-0 text-amber-400 hover:text-amber-600"
                aria-label="Dismiss"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.22 5.22a.75.75 0 0 1 1.06 0L10 8.94l3.72-3.72a.75.75 0 1 1 1.06 1.06L11.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06L10 11.06l-3.72 3.72a.75.75 0 0 1-1.06-1.06L8.94 10 5.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" /></svg>
              </button>
            </div>
          </div>
        )}

        {/* ── Form card ── */}
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 p-8">
          {/*
           * key={formKey} forces a remount on success, resetting all
           * uncontrolled inputs without needing individual refs.
           */}
          <form
            key={formKey}
            ref={formRef}
            onSubmit={handleSubmit}
            className="space-y-6"
            noValidate
          >

            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                placeholder="e.g. Spacious 2-bedroom in Kilimani"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Price */}
            <div>
              <label
                htmlFor="price"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Price{' '}
                <span className="font-normal text-gray-400">(KES / month)</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-gray-400">
                  KES
                </span>
                <input
                  type="number"
                  id="price"
                  name="price"
                  required
                  min={0}
                  placeholder="25000"
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-12 pr-4 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="location"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Location
              </label>
              <input
                type="text"
                id="location"
                name="location"
                required
                placeholder="e.g. Kilimani, Nairobi or Milimani, Kisumu"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Water availability */}
            <div>
              <label
                htmlFor="water_availability"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Water Availability
              </label>
              <select
                id="water_availability"
                name="water_availability"
                required
                defaultValue=""
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="" disabled>
                  Select water availability…
                </option>
                <option value="constant">Constant — water available 24/7</option>
                <option value="intermittent">Intermittent — available some hours</option>
                <option value="none">None — no piped water</option>
              </select>
            </div>

            {/* Bedrooms */}
            <div>
              <label
                htmlFor="bedrooms"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Bedrooms
              </label>
              <input
                type="number"
                id="bedrooms"
                name="bedrooms"
                required
                min={0}
                placeholder="e.g. 2"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {/* Distance to CBD */}
            <div>
              <label
                htmlFor="distance_to_cbd_km"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Distance to CBD{' '}
                <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="distance_to_cbd_km"
                  name="distance_to_cbd_km"
                  min={0}
                  step={0.1}
                  placeholder="e.g. 5.2"
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-4 pr-12 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-sm text-gray-400">
                  km
                </span>
              </div>
            </div>

            {/* ── Photo upload ── */}
            <div>
              <p className="block text-sm font-medium text-gray-700 mb-1.5">
                Photos{' '}
                <span className="font-normal text-gray-400">
                  optional · max {MAX_FILES} · 5 MB each
                </span>
              </p>

              {/* Drop zone */}
              <div
                role="button"
                tabIndex={atLimit ? -1 : 0}
                aria-disabled={atLimit}
                aria-label={
                  atLimit
                    ? `Maximum ${MAX_FILES} photos reached`
                    : 'Click or drag photos here to upload'
                }
                onClick={() => !atLimit && fileInputRef.current?.click()}
                onKeyDown={(e) =>
                  e.key === 'Enter' && !atLimit && fileInputRef.current?.click()
                }
                onDragOver={(e) => {
                  e.preventDefault()
                  if (!atLimit) setIsDragOver(true)
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragOver(false)
                  addFiles(Array.from(e.dataTransfer.files))
                }}
                className={[
                  'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors',
                  atLimit
                    ? 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-50'
                    : isDragOver
                      ? 'cursor-copy border-blue-400 bg-blue-50'
                      : 'cursor-pointer border-gray-300 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/40',
                ].join(' ')}
              >
                {/* Cloud-upload icon */}
                <svg
                  className={`mb-2.5 h-9 w-9 transition-colors ${
                    isDragOver ? 'text-blue-500' : 'text-gray-400'
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
                  />
                </svg>

                <p
                  className={`text-sm font-medium transition-colors ${
                    isDragOver ? 'text-blue-700' : 'text-gray-700'
                  }`}
                >
                  {isDragOver
                    ? 'Drop to add photos'
                    : previews.length > 0
                      ? `Add more (${previews.length} / ${MAX_FILES} selected)`
                      : 'Click to browse or drag & drop'}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  JPEG · PNG · WebP
                </p>
              </div>

              {/* Hidden native file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_ATTR}
                multiple
                disabled={atLimit}
                className="sr-only"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    addFiles(Array.from(e.target.files))
                  }
                  // Reset value so the same file can be re-added after removal.
                  e.target.value = ''
                }}
              />

              {/* Upload / validation error */}
              {uploadError && (
                <p
                  role="alert"
                  className="mt-2 flex items-start gap-1.5 text-sm text-red-600"
                >
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {uploadError}
                </p>
              )}

              {/* Thumbnail grid */}
              {previews.length > 0 && (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={previews.map((p) => p.objectUrl)} strategy={horizontalListSortingStrategy}>
                    <ul
                      className="mt-3 flex flex-wrap gap-3"
                      aria-label="Selected photos — drag to reorder"
                    >
                      {previews.map((preview, idx) => (
                        <SortableThumbnail
                          key={preview.objectUrl}
                          preview={preview}
                          index={idx}
                          isUploading={isUploading}
                          uploadDone={uploadDone}
                          onRemove={removePreview}
                        />
                      ))}
                    </ul>
                  </SortableContext>
                </DndContext>
              )}
            </div>

            {/* ── Submit button ── */}
            <button
              type="submit"
              disabled={isBusy}
              className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {compressing ? (
                <span className="flex items-center justify-center gap-2">
                  <Spinner />
                  Compressing photos…
                </span>
              ) : isUploading ? (
                <span className="flex items-center justify-center gap-2">
                  <Spinner />
                  Uploading ({uploadDone} / {previews.length})…
                </span>
              ) : pending ? (
                <span className="flex items-center justify-center gap-2">
                  <Spinner />
                  Saving listing…
                </span>
              ) : (
                'Add Listing'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
