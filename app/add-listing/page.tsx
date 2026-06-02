import type { Metadata } from 'next'
import ListingForm from './listing-form'
import Header from '@/app/components/header'

export const metadata: Metadata = {
  title: 'Add a Listing — NyumbaFind',
  description: 'Post your rental property in Nairobi on NyumbaFind',
}

export default function AddListingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header variant="back" />
      <ListingForm />
    </div>
  )
}
