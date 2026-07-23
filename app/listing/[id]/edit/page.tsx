import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { createServerClient } from '@/app/lib/supabase/server'
import { cookies } from 'next/headers'
import Header from '@/app/components/header'
import { PageGlow } from '@/components/ui/page-glow'
import EditListingForm from './edit-form'

export const metadata: Metadata = {
  title: 'Edit Listing — NyumbaFind',
}

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = createServerClient()

  const { data: listing, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !listing) {
    notFound()
  }

  return (
    <div className="relative min-h-screen bg-[#faf8f5]">
      <PageGlow />
      <Header variant="back" />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <EditListingForm listing={listing} />
      </div>
    </div>
  )
}
