import type { Metadata } from 'next'
import Header from '@/app/components/header'
import PageTransition from '@/app/components/page-transition'

export const metadata: Metadata = {
  title: 'Messages — NyumbaFind',
  description: 'Chat with tenants and landlords on NyumbaFind',
}

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <PageTransition>{children}</PageTransition>
    </div>
  )
}
