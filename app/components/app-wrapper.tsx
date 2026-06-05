'use client'

import { AuthProvider } from '@/app/components/auth-provider'

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}
