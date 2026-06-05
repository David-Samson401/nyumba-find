import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Add a Listing — NyumbaFind',
  description: 'Post your rental property in Nairobi on NyumbaFind',
}

export default function AddListingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
