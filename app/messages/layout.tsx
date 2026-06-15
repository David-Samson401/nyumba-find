import type { Metadata } from 'next'
import Header from '@/app/components/header'
import { PageGlow } from '@/components/ui/page-glow'

export const metadata: Metadata = {
  title: 'Messages — NyumbaFind',
  description: 'Chat with tenants and landlords on NyumbaFind',
}

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#f8f9fb]">
      <PageGlow />
      <Header />
      {children}
    </div>
  )
}
