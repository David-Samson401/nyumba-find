const fs = require("fs");
const bq = String.fromCharCode(96);
const d = String.fromCharCode(36);

// ========== 1. CREATE actions.ts ==========
const actions = bq + "'use server'\n\nimport { createClient } from '@supabase/supabase-js'\n\nfunction getServerSupabase(accessToken: string) {\n  return createClient(\n    process.env.NEXT_PUBLIC_SUPABASE_URL!,\n    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,\n    {\n      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },\n      global: { headers: { Authorization: " + bq + "Bearer " + d + "{accessToken}" + bq + " } },\n    }\n  )\n}\n\nexport type NotificationItem = {\n  id: string\n  type: string\n  title: string\n  description: string\n  link: string | null\n  is_read: boolean\n  created_at: string\n}\n\nexport async function getNotifications(userId: string, accessToken: string): Promise<NotificationItem[]> {\n  const supabase = getServerSupabase(accessToken)\n  const { data, error } = await supabase\n    .from('notifications')\n    .select('*')\n    .eq('user_id', userId)\n    .order('created_at', { ascending: false })\n\n  if (error || !data) return []\n  return data\n}\n\nexport async function markAsRead(notificationId: string, accessToken: string): Promise<void> {\n  const supabase = getServerSupabase(accessToken)\n  await supabase.from('notifications').update({ is_read: true }).eq('id', notificationId)\n}\n\nexport async function markAllAsRead(userId: string, accessToken: string): Promise<void> {\n  const supabase = getServerSupabase(accessToken)\n  await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false)\n}\n\nexport async function getUnreadCount(userId: string, accessToken: string): Promise<number> {\n  const supabase = getServerSupabase(accessToken)\n  const { count, error } = await supabase\n    .from('notifications')\n    .select('*', { count: 'exact', head: true })\n    .eq('user_id', userId)\n    .eq('is_read', false)\n\n  if (error) return 0\n  return count ?? 0\n}\n" + bq;
fs.writeFileSync("app/notifications/actions.ts", actions, "utf8");
console.log("[1/3] actions.ts created");

// ========== 2. MODIFY page.tsx ==========
let page = fs.readFileSync("app/notifications/page.tsx", "utf8");

page = page.replace(
  "import { useState, useCallback, type JSX } from 'react'",
  "import { useState, useEffect, useCallback, type JSX } from 'react'"
);

page = page.replace(
  "import { useAuth } from '@/app/components/auth-provider'",
  "import { useAuth } from '@/app/components/auth-provider'\nimport { supabase } from '@/app/lib/supabase/client'\nimport { getNotifications, markAsRead as markReadAction, markAllAsRead as markAllReadAction, type NotificationItem } from './actions'"
);

page = page.replace(
  "type NotificationType = 'message' | 'view' | 'inquiry' | 'boost' | 'system'\n\ninterface Notification {\n  id: string\n  type: NotificationType\n  title: string\n  description: string\n  timestamp: string\n  date: Date\n  isRead: boolean\n  link?: string\n}",
  "type NotificationType = 'message' | 'view' | 'inquiry' | 'boost' | 'system'\n\ninterface NotificationUI extends NotificationItem {\n  type: NotificationType\n}"
);

page = page.replace(
  /const MOCK_NOTIFICATIONS: Notification\[\] = \[[\s\S]*?\];/,
  "// MOCK_NOTIFICATIONS removed \u2014 using real data from server"
);

page = page.replace(
  "const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS)",
  "const [notifications, setNotifications] = useState<NotificationUI[]>([])\n  const [loadingData, setLoadingData] = useState(true)"
);

page = page.replace(
  "const filtered = tab === 'unread'",
  "useEffect(() => {\n    if (!user) { setLoadingData(false); return }\n    let cancelled = false\n    setLoadingData(true)\n    ;(async () => {\n      const { data: { session } } = await supabase.auth.getSession()\n      if (!session || cancelled) return\n      const data = await getNotifications(user.id, session.access_token)\n      if (!cancelled) { setNotifications(data as NotificationUI[]); setLoadingData(false) }\n    })()\n    return () => { cancelled = true }\n  }, [user])\n\n  const filtered = tab === 'unread'"
);

page = page.replace(
  "for (const n of filtered) {\n      const label = groupLabel(n.date)",
  "for (const n of filtered) {\n      const label = groupLabel(new Date(n.created_at))"
);

page = page.replace(
  "const unreadCount = notifications.filter((n) => !n.isRead).length",
  "const unreadCount = notifications.filter((n) => !n.is_read).length"
);

page = page.replace(
  "function markAsRead(id: string) {\n    setNotifications((prev) =>\n      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))\n    )\n  }",
  "async function markAsRead(id: string) {\n    setNotifications((prev) =>\n      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))\n    )\n    const { data: { session } } = await supabase.auth.getSession()\n    if (session) { markReadAction(id, session.access_token) }\n  }"
);

page = page.replace(
  "function markAllAsRead() {\n    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))\n  }",
  "async function markAllAsRead() {\n    if (!user) return\n    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))\n    const { data: { session } } = await supabase.auth.getSession()\n    if (session) { markAllReadAction(user.id, session.access_token) }\n  }"
);

page = page.replace(
  "if (!n.isRead) markAsRead(n.id)",
  "if (!n.is_read) markAsRead(n.id)"
);

page = page.replace(/n\.isRead/g, "n.is_read");

page = page.replace(
  '<p className="mt-1 text-xs text-gray-400">{n.timestamp}</p>',
  '<p className="mt-1 text-xs text-gray-400">{relativeTime(n.created_at)}</p>'
);

page = page.replace(
  "function groupLabel(d: Date): string {\n  if (isToday(d)) return 'Today'\n  if (isYesterday(d)) return 'Yesterday'\n  return 'Earlier'\n}",
  "function groupLabel(d: Date): string {\n  if (isToday(d)) return 'Today'\n  if (isYesterday(d)) return 'Yesterday'\n  return 'Earlier'\n}\n\nfunction relativeTime(dateStr: string): string {\n  const now = Date.now()\n  const then = new Date(dateStr).getTime()\n  const diffMs = now - then\n  const diffMin = Math.floor(diffMs / 60000)\n  if (diffMin < 1) return 'Just now'\n  if (diffMin < 60) return diffMin + ' min ago'\n  const diffHr = Math.floor(diffMin / 60)\n  if (diffHr < 24) return diffHr + ' hour' + (diffHr > 1 ? 's' : '') + ' ago'\n  const diffDay = Math.floor(diffHr / 24)\n  if (diffDay === 1) return 'Yesterday'\n  if (diffDay < 7) return diffDay + ' days ago'\n  return new Date(dateStr).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })\n}"
);

page = page.replace(
  "const { user, isLoading } = useAuth()",
  "const { user, isLoading: authLoading } = useAuth()"
);

page = page.replace(
  "{isLoading ? (",
  "{authLoading || loadingData ? ("
);

fs.writeFileSync("app/notifications/page.tsx", page, "utf8");
console.log("[2/3] page.tsx modified");

// ========== 3. MODIFY header.tsx ==========
let header = fs.readFileSync("app/components/header.tsx", "utf8");

header = header.replace(
  "import { getUnreadCount } from '@/app/messages/actions'",
  "import { getUnreadCount } from '@/app/messages/actions'\nimport { getUnreadCount as getNotifUnreadCount } from '@/app/notifications/actions'"
);

header = header.replace(
  "const [unreadCount, setUnreadCount] = useState(0)",
  "const [unreadCount, setUnreadCount] = useState(0)\n  const [notifUnreadCount, setNotifUnreadCount] = useState(0)"
);

header = header.replace(
  "if (!user) {\n      setUnreadCount(0)\n      return\n    }",
  "if (!user) {\n      setUnreadCount(0)\n      setNotifUnreadCount(0)\n      return\n    }"
);

header = header.replace(
  "const count = await getUnreadCount(user.id, session.access_token)\n      if (!cancelled) setUnreadCount(count)",
  "const count = await getUnreadCount(user.id, session.access_token)\n      if (!cancelled) setUnreadCount(count)\n      const notifCount = await getNotifUnreadCount(user.id, session.access_token)\n      if (!cancelled) setNotifUnreadCount(notifCount)"
);

fs.writeFileSync("app/components/header.tsx", header, "utf8");
console.log("[3/3] header.tsx modified");

console.log("All changes applied.");
