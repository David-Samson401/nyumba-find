'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

export type Conversation = {
  id: string
  listing_id: string
  tenant_id: string
  landlord_id: string
  created_at: string
  last_message: string | null
  last_message_at: string | null
  unread_count: number
  participant_name: string
  listing_title: string
  listing_image: string | null
}

export type Message = {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  created_at: string
  is_me: boolean
}

async function getServerSupabase(accessToken?: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    },
  })

  return supabase
}

export async function createConversation(listingId: string, userId: string, accessToken: string): Promise<string> {
  const supabase = await getServerSupabase(accessToken)

  const { data: listing, error: listingError } = await supabase
    .from('listings')
    .select('id, title, landlord_id')
    .eq('id', listingId)
    .single()

  if (listingError || !listing || !listing.landlord_id) {
    throw new Error(listingError ? `Listing error: ${listingError.message}` : 'Listing not found')
  }

  if (listing.landlord_id === userId) {
    throw new Error('You cannot contact yourself')
  }

  const { data: conv, error: convError } = await supabase
    .from('conversations')
    .upsert({
      listing_id: listingId,
      tenant_id: userId,
      landlord_id: listing.landlord_id,
    }, { onConflict: 'listing_id,tenant_id' })
    .select('id')
    .single()

  if (convError || !conv) {
    throw new Error(convError ? `Conversation error: ${convError.message}` : 'Failed to create conversation')
  }

  const { data: existingMsg } = await supabase
    .from('messages')
    .select('id')
    .eq('conversation_id', conv.id)
    .limit(1)

  if (!existingMsg || existingMsg.length === 0) {
    const { error: msgError } = await supabase.from('messages').insert({
      conversation_id: conv.id,
      sender_id: userId,
      content: `Hi, I'm interested in "${listing.title}"`,
    })
    if (msgError) {
      console.error('[createConversation] message insert error:', msgError.message)
    }

    try {
      await supabase.rpc('create_notification', {
        p_user_id: listing.landlord_id,
        p_type: 'inquiry',
        p_title: 'New inquiry',
        p_description: `Someone is interested in "${listing.title}"`,
        p_link: `/messages?c=${conv.id}`,
      })
    } catch (e: unknown) {
      console.error('[createConversation] notification error:', e instanceof Error ? e.message : e)
    }
  }

  revalidatePath('/messages')
  return conv.id
}

export async function getConversations(userId: string, accessToken: string): Promise<Conversation[]> {
  const supabase = await getServerSupabase(accessToken)

  const { data: conversations, error } = await supabase
    .from('conversations')
    .select(`
      id, listing_id, tenant_id, landlord_id, created_at,
      listings!inner(title, images),
      messages!messages_conversation_id_fkey(id, content, created_at, sender_id, read_at)
    `)
    .or(`tenant_id.eq.${userId},landlord_id.eq.${userId}`)
    .order('created_at', { ascending: false })

  if (error || !conversations) return []

  return conversations.map((c: any) => {
    const messages = c.messages || []
    const unreadCount = messages.filter((m: any) => m.sender_id !== userId && !m.read_at).length
    const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null
    const listing = c.listings
    const isTenant = c.tenant_id === userId

    return {
      id: c.id,
      listing_id: c.listing_id,
      tenant_id: c.tenant_id,
      landlord_id: c.landlord_id,
      created_at: c.created_at,
      last_message: lastMsg?.content ?? null,
      last_message_at: lastMsg?.created_at ?? null,
      unread_count: unreadCount,
      participant_name: isTenant ? 'Landlord' : 'Tenant',
      listing_title: listing?.title ?? '',
      listing_image: listing?.images?.[0] ?? null,
    }
  })
}

export async function getMessages(conversationId: string, userId: string, accessToken: string): Promise<Message[]> {
  const supabase = await getServerSupabase(accessToken)

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })

  if (error || !data) return []

  return data.map((m: any) => ({
    id: m.id,
    conversation_id: m.conversation_id,
    sender_id: m.sender_id,
    content: m.content,
    created_at: m.created_at,
    is_me: m.sender_id === userId,
  }))
}

export async function sendMessage(conversationId: string, content: string, userId: string, accessToken: string): Promise<void> {
  const supabase = await getServerSupabase(accessToken)

  const trimmed = content.trim()
  if (!trimmed) return

  const { error } = await supabase.from('messages').insert({
    conversation_id: conversationId,
    sender_id: userId,
    content: trimmed,
  })

  if (error) throw new Error(error.message)

  const { data: conv } = await supabase
    .from('conversations')
    .select('tenant_id, landlord_id')
    .eq('id', conversationId)
    .single()

  if (conv) {
    const recipientId = conv.tenant_id === userId ? conv.landlord_id : conv.tenant_id
    try {
      await supabase.rpc('create_notification', {
        p_user_id: recipientId,
        p_type: 'message',
        p_title: 'New message',
        p_description: trimmed.slice(0, 100) + (trimmed.length > 100 ? '...' : ''),
        p_link: `/messages?c=${conversationId}`,
      })
    } catch (e: unknown) {
      console.error('[sendMessage] notification error:', e instanceof Error ? e.message : e)
    }
  }

  revalidatePath('/messages')
}

export async function deleteMessage(messageId: string, userId: string, accessToken: string): Promise<void> {
  const supabase = await getServerSupabase(accessToken)

  // Only allow deleting your own message
  const { error } = await supabase.from('messages').delete().eq('id', messageId).eq('sender_id', userId)
  if (error) throw new Error(error.message)
}

export async function deleteConversation(conversationId: string, userId: string, accessToken: string): Promise<void> {
  const supabase = await getServerSupabase(accessToken)

  // Delete the conversation (messages are cascade deleted)
  await supabase.from('conversations').delete().eq('id', conversationId)
}

export async function markConversationRead(conversationId: string, userId: string, accessToken: string): Promise<void> {
  const supabase = await getServerSupabase(accessToken)

  await supabase
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId)
    .neq('sender_id', userId)
    .is('read_at', null)
}

export async function getUnreadCount(userId: string, accessToken: string): Promise<number> {
  const supabase = await getServerSupabase(accessToken)

  const { data: conversations, error } = await supabase
    .from('conversations')
    .select('id')
    .or(`tenant_id.eq.${userId},landlord_id.eq.${userId}`)

  if (error || !conversations || conversations.length === 0) return 0

  const conversationIds = conversations.map((c) => c.id)

  const { count, error: countError } = await supabase
    .from('messages')
    .select('*', { count: 'exact', head: true })
    .in('conversation_id', conversationIds)
    .neq('sender_id', userId)
    .is('read_at', null)

  if (countError) return 0

  return count ?? 0
}
