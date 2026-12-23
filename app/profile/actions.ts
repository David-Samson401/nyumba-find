'use server'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

async function deleteOwnPhotos(supabase: SupabaseClient): Promise<void> {
  // The database returns up to 100 names at a time.
  while (true) {
    const { data, error } = await supabase.rpc('get_my_listing_images')
    if (error) throw new Error(`Could not delete your photos: ${error.message}`)

    const names = (data ?? []) as string[]
    if (names.length === 0) return

    const { data: removed, error: removeError } = await supabase.storage.from('listing-images').remove(names)
    // Storage skips files it may not delete without an error, which would loop forever.
    if (removeError || !removed?.length) {
      throw new Error(`Could not delete your photos: ${removeError?.message ?? 'please try again.'}`)
    }
  }
}

export async function deleteUserAccount(accessToken: string): Promise<void> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  })

  // Photos go first: if this fails the account still exists and the user can retry.
  await deleteOwnPhotos(supabase)

  const { error } = await supabase.rpc('delete_user_account')

  if (error) {
    throw new Error(error.message)
  }
}
