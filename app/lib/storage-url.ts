/** True only for files in this project's public listing-images bucket. */
export function isListingImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return (
      parsed.origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin &&
      parsed.pathname.startsWith('/storage/v1/object/public/listing-images/') &&
      parsed.pathname.length > 50
    )
  } catch {
    return false
  }
}
