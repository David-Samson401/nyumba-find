const fs = require("fs");
let p = fs.readFileSync("app/notifications/page.tsx", "utf8");

// Normalize line endings first
p = p.replace(/\r\n/g, "\n");

// 1. Fix interface type
const oldType = `type NotificationType = 'message' | 'view' | 'inquiry' | 'boost' | 'system'

interface Notification {
  id: string
  type: NotificationType
  title: string
  description: string
  timestamp: string
  date: Date
  isRead: boolean
  link?: string
}`;
const newType = `type NotificationType = 'message' | 'view' | 'inquiry' | 'boost' | 'system'

interface NotificationUI extends NotificationItem {
  type: NotificationType
}`;
if (p.includes(oldType)) {
  p = p.replace(oldType, newType);
  console.log("  [1] interface fixed");
} else {
  console.log("  [1] interface NOT found (may already be fixed)");
}

// 2. Remove MOCK_NOTIFICATIONS
const mockMatch = p.match(/const MOCK_NOTIFICATIONS: Notification\[\] = \[[\s\S]*?\];/);
if (mockMatch) {
  p = p.replace(mockMatch[0], "// MOCK_NOTIFICATIONS removed");
  console.log("  [2] MOCK_NOTIFICATIONS removed");
} else {
  console.log("  [2] MOCK_NOTIFICATIONS NOT found");
}

// 3. Update useState
const oldState = "const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS)";
const newState = `const [notifications, setNotifications] = useState<NotificationUI[]>([])
  const [loadingData, setLoadingData] = useState(true)`;
if (p.includes(oldState)) {
  p = p.replace(oldState, newState);
  console.log("  [3] useState fixed");
} else {
  console.log("  [3] useState NOT found");
}

// 4. Add useEffect
const filterLine = "  const filtered = tab === ";
if (p.includes(filterLine)) {
  const effect = `  useEffect(() => {
    if (!user) { setLoadingData(false); return }
    let cancelled = false
    setLoadingData(true)
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || cancelled) return
      const data = await getNotifications(user.id, session.access_token)
      if (!cancelled) { setNotifications(data as NotificationUI[]); setLoadingData(false) }
    })()
    return () => { cancelled = true }
  }, [user])

  const filtered = tab === `;
  p = p.replace(filterLine, effect);
  console.log("  [4] useEffect added");
}

// 5. Fix date
p = p.replace("const label = groupLabel(n.date)", "const label = groupLabel(new Date(n.created_at))");

// 6. Fix unreadCount
p = p.replace(
  "const unreadCount = notifications.filter((n) => !n.isRead).length",
  "const unreadCount = notifications.filter((n) => !n.is_read).length"
);

// 7. Fix markAsRead
p = p.replace(
  `  function markAsRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    )
  }`,
  `  async function markAsRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    )
    const { data: { session } } = await supabase.auth.getSession()
    if (session) { markReadAction(id, session.access_token) }
  }`
);

// 8. Fix markAllAsRead
p = p.replace(
  `  function markAllAsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
  }`,
  `  async function markAllAsRead() {
    if (!user) return
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    const { data: { session } } = await supabase.auth.getSession()
    if (session) { markAllReadAction(user.id, session.access_token) }
  }`
);

// 9. Fix isRead refs
p = p.replace("if (!n.isRead) markAsRead(n.id)", "if (!n.is_read) markAsRead(n.id)");
// Replace remaining n.isRead in JSX
p = p.replace(/n\.isRead/g, "n.is_read");

// 10. Fix timestamp
p = p.replace(
  "<p className=\"mt-1 text-xs text-gray-400\">{n.timestamp}</p>",
  "<p className=\"mt-1 text-xs text-gray-400\">{relativeTime(n.created_at)}</p>"
);

// 11. Add relativeTime function
const groupFn = `function groupLabel(d: Date): string {
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return 'Earlier'
}`;
const groupFnNew = `function groupLabel(d: Date): string {
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return 'Earlier'
}

function relativeTime(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diffMs = now - then
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return 'Just now'
  if (diffMin < 60) return diffMin + ' min ago'
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return diffHr + ' hour' + (diffHr > 1 ? 's' : '') + ' ago'
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay === 1) return 'Yesterday'
  if (diffDay < 7) return diffDay + ' days ago'
  return new Date(dateStr).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })
}`;
p = p.replace(groupFn, groupFnNew);

// 12. Fix isLoading
p = p.replace("const { user, isLoading } = useAuth()", "const { user, isLoading: authLoading } = useAuth()");
p = p.replace("{isLoading ? (", "{authLoading || loadingData ? (");

fs.writeFileSync("app/notifications/page.tsx", p, "utf8");
console.log("page.tsx fixed successfully");
