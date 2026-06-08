import type { Metadata } from 'next'
import Header from '@/app/components/header'

export const metadata: Metadata = {
  title: 'Messages — NyumbaFind',
  description: 'Chat with tenants and landlords on NyumbaFind',
}

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      <Header />
      {children}
    </div>
  )
}
