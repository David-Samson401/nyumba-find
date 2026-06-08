import type { Metadata } from 'next'
import Header from '@/app/components/header'

export const metadata: Metadata = {
  title: 'Saved Listings — NyumbaFind',
  description: 'View your saved and bookmarked properties on NyumbaFind',
}

export default function SavedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      <Header />
      {children}
    </div>
  )
}
