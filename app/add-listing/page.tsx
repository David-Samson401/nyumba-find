import type { Metadata } from 'next'
import ListingForm from './listing-form'

export const metadata: Metadata = {
  title: 'Add a Listing — NyumbaFind',
  description: 'Post your rental property in Nairobi on NyumbaFind',
}

/**
 * Server Component — renders the interactive listing form.
 * Data mutation is handled by the Server Action in ./actions.ts.
 */
export default function AddListingPage() {
  return <ListingForm />
}
