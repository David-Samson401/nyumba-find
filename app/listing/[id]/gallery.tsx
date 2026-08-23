'use client'

import { useState } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'

type GalleryProps = {
  title: string
  images: string[]
}

function useGallery(title: string, images: string[]) {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)

  const lightbox = (
    <Lightbox
      open={open}
      close={() => setOpen(false)}
      index={index}
      slides={images.map((src) => ({ src, alt: title }))}
      plugins={[Zoom, Counter]}
      zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
      controller={{ closeOnPullDown: true, closeOnBackdropClick: true }}
      on={{ view: ({ index: next }) => setIndex(next) }}
    />
  )

  const openAt = (i: number) => {
    setIndex(i)
    setOpen(true)
  }

  return { openAt, lightbox }
}

export function ListingHeroImage({ title, images, isFeatured }: GalleryProps & { isFeatured: boolean }) {
  const { openAt, lightbox } = useGallery(title, images)

  if (images.length === 0) {
    return (
      <div className="relative aspect-[16/9] w-full bg-gray-100">
        <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-300">
          <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
          </svg>
          <span className="text-sm text-gray-400">No photos</span>
        </div>
        {isFeatured && (
          <div className="absolute right-4 top-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-amber-900 shadow-sm">
              ⭐ FEATURED
            </span>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => openAt(0)}
        aria-label={`Open photos of ${title}`}
        className="group relative block aspect-[16/9] w-full cursor-zoom-in bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
      >
        <img
          src={images[0]}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10 group-focus-visible:bg-black/10" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M3.75 3.5a.75.75 0 0 0-.75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A2.25 2.25 0 0 1 3.75 2.25h3.5a.75.75 0 0 1 0 1.5h-3.5ZM13.5 3a.75.75 0 0 1 .75-.75h1.75A2.25 2.25 0 0 1 18.25 4.5v1.75a.75.75 0 0 1-1.5 0V4.5a.75.75 0 0 0-.75-.75h-1.75A.75.75 0 0 1 13.5 3ZM3 12.25a.75.75 0 0 1 .75.75v1.75c0 .414.336.75.75.75h1.75a.75.75 0 0 1 0 1.5H4.5A2.25 2.25 0 0 1 2.25 14.75V13a.75.75 0 0 1 .75-.75Zm15.25.75a.75.75 0 0 0-1.5 0v1.75a.75.75 0 0 1-.75.75h-1.75a.75.75 0 0 0 0 1.5h1.75a2.25 2.25 0 0 0 2.25-2.25V13ZM7 6.5A1.5 1.5 0 0 1 8.5 5h7A1.5 1.5 0 0 1 17 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 13.5v-7Z" />
          </svg>
          View all photos
        </span>
        {isFeatured && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-amber-900 shadow-sm">
            ⭐ FEATURED
          </span>
        )}
      </button>
      {lightbox}
    </>
  )
}

export function PhotoGrid({ title, images }: GalleryProps) {
  const { openAt, lightbox } = useGallery(title, images)

  if (images.length < 2) return null

  return (
    <div className="mt-8 border-t border-gray-100 pt-6">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Photos</h2>
        <span className="text-xs text-gray-400">{images.length} photos · tap to zoom</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((url, i) => (
          <button
            key={i}
            type="button"
            onClick={() => openAt(i)}
            aria-label={`Open photo ${i + 1} of ${images.length}`}
            className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-xl bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <img
              src={url}
              alt={`${title} — photo ${i + 1}`}
              className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              loading="lazy"
            />
            <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10 group-focus-visible:bg-black/10" aria-hidden="true" />
            <span className="absolute bottom-2 left-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 group-focus-visible:opacity-100">
              {i + 1}/{images.length}
            </span>
          </button>
        ))}
      </div>
      {lightbox}
    </div>
  )
}
