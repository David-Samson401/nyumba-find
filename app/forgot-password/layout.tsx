import type { Metadata } from 'next'
import Header from '@/app/components/header'
import { PageGlow } from '@/components/ui/page-glow'

export const metadata: Metadata = {
  title: 'Forgot Password — NyumbaFind',
  description: 'Reset your NyumbaFind account password',
}

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#f8f9fb]">
      <PageGlow />
      <Header />
      {children}
    </div>
  )
}
