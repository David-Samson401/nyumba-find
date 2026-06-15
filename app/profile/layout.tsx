import type { Metadata } from 'next'
import { Suspense } from 'react'
import Header from '@/app/components/header'
import { PageGlow } from '@/components/ui/page-glow'

export const metadata: Metadata = {
  title: 'My Account — NyumbaFind',
  description: 'Manage your NyumbaFind account settings and preferences',
}

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#f8f9fb]">
      <PageGlow />
      <Header />
      <Suspense>
        {children}
      </Suspense>
    </div>
  )
}
