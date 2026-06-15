import type { Metadata } from 'next'
import Header from '@/app/components/header'

export const metadata: Metadata = {
  title: 'Map View — NyumbaFind',
  description: 'Browse all rental listings on an interactive map of Nairobi',
}

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#f8f9fb]">
      <Header />
      {children}
    </div>
  )
}
