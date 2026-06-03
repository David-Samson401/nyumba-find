import type { Metadata } from 'next'
import Header from '@/app/components/header'
import PageTransition from '@/app/components/page-transition'

export const metadata: Metadata = {
  title: 'My Account — NyumbaFind',
  description: 'Manage your NyumbaFind account settings and preferences',
}

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <PageTransition>{children}</PageTransition>
    </div>
  )
}
