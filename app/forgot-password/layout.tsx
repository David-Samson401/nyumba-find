import type { Metadata } from 'next'
import Header from '@/app/components/header'

export const metadata: Metadata = {
  title: 'Forgot Password — NyumbaFind',
  description: 'Reset your NyumbaFind account password',
}

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      <Header />
      {children}
    </div>
  )
}
