import type { Metadata } from 'next'
import Header from '@/app/components/header'
import PageTransition from '@/app/components/page-transition'

export const metadata: Metadata = {
  title: 'Notifications — NyumbaFind',
  description: 'View your listing activity and updates on NyumbaFind',
}

export default function NotificationsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <PageTransition>{children}</PageTransition>
    </div>
  )
}
