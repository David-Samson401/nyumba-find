'use server'

import { createClient } from '@supabase/supabase-js'

export async function deleteUserAccount(accessToken: string): Promise<void> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  })

  const { error } = await supabase.rpc('delete_user_account')

  if (error) {
    throw new Error(error.message)
  }
}
