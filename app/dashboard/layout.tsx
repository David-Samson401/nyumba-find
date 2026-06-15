import type { Metadata } from 'next'
import Header from '@/app/components/header'
import { PageGlow } from '@/components/ui/page-glow'

export const metadata: Metadata = {
  title: 'My Adverts — NyumbaFind',
  description: 'Manage your property listings and track performance',
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#f8f9fb]">
      <PageGlow />
      <Header />
      {children}
    </div>
  )
}
