import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Reset Password — NyumbaFind',
  robots: 'noindex, nofollow',
}

export default function AuthCallbackLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
