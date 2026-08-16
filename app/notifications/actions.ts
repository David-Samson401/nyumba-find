'use server'

import { createClient } from '@supabase/supabase-js'

function getServerSupabase(accessToken: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    }
  )
}

export type NotificationItem = {
  id: string
  type: string
  title: string
  description: string
  link: string | null
  is_read: boolean
  created_at: string
}

export async function getNotifications(userId: string, accessToken: string): Promise<NotificationItem[]> {
  const supabase = getServerSupabase(accessToken)
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[getNotifications] Error:', error.message, 'Code:', error.code)
    return []
  }
  if (!data) {
    console.warn('[getNotifications] No data returned for user:', userId)
    return []
  }
  console.log('[getNotifications] Found', data.length, 'notifications for user:', userId)
  return data
}

export async function markAsRead(notificationId: string, accessToken: string): Promise<void> {
  const supabase = getServerSupabase(accessToken)
  await supabase.from('notifications').update({ is_read: true }).eq('id', notificationId)
}

export async function markAllAsRead(userId: string, accessToken: string): Promise<void> {
  const supabase = getServerSupabase(accessToken)
  await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false)
}

export async function deleteNotification(notificationId: string, accessToken: string): Promise<void> {
  const supabase = getServerSupabase(accessToken)
  await supabase.from('notifications').delete().eq('id', notificationId)
}

export async function getUnreadCount(userId: string, accessToken: string): Promise<number> {
  const supabase = getServerSupabase(accessToken)
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false)

  if (error) return 0
  return count ?? 0
}