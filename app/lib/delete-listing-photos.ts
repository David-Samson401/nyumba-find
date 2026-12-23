import type { SupabaseClient } from '@supabase/supabase-js'
import { isListingImageUrl } from '@/app/lib/storage-url'

const BUCKET = 'listing-images'
const PATH_PREFIX = `/storage/v1/object/public/${BUCKET}/`

/**
 * Removes a deleted listing's photos from storage. Call it after the listing is
 * gone. Failures are logged rather than thrown: the listing is already deleted,
 * and account deletion later sweeps up anything the owner still has.
 */
export async function deleteListingPhotos(supabase: SupabaseClient, images: string[] | null): Promise<void> {
  try {
    const paths = new Set(
      (images ?? []).filter(isListingImageUrl).map((url) => decodeURIComponent(new URL(url).pathname.slice(PATH_PREFIX.length)))
    )

    const unused: string[] = []
    for (const path of paths) {
      // A listing can point at any photo URL, so keep photos another listing uses.
      const { publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(path).data
      const { data, error } = await supabase.from('listings').select('id').contains('images', [publicUrl]).limit(1)
      if (error) throw error
      if (data.length === 0) unused.push(path)
    }
    if (unused.length === 0) return

    const { data: removed, error } = await supabase.storage.from(BUCKET).remove(unused)
    if (error) throw error
    if (removed.length < unused.length) {
      console.warn(`[deleteListingPhotos] removed ${removed.length} of ${unused.length} photos`)
    }
  } catch (e) {
    console.error('[deleteListingPhotos]', e instanceof Error ? e.message : e)
  }
}
