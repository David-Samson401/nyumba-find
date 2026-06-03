import type { Metadata } from 'next'
import Header from '@/app/components/header'
import PageTransition from '@/app/components/page-transition'

export const metadata: Metadata = {
  title: 'Sign In — NyumbaFind',
  description: 'Sign in to your NyumbaFind account',
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <PageTransition>{children}</PageTransition>
    </div>
  )
}
