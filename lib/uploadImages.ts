import { supabase } from '@/app/lib/supabase/client'

export async function uploadListingImages(files: File[]): Promise<string[]> {
  const urls: string[] = []

  for (const file of files) {
    // Validate
    if (file.size > 5 * 1024 * 1024) {
      throw new Error(`${file.name} exceeds 5MB`)
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const allowed = ['jpg', 'jpeg', 'png', 'webp']
    if (!allowed.includes(ext)) {
      throw new Error(`Invalid file type: ${ext}`)
    }

    // Unique filename
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${ext}`

    // Upload
    const { data: uploadData, error: uploadError } = await supabase
      .storage
      .from('listing-images')
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`)
    }

    // CORRECT: Use getPublicUrl() — this is the official Supabase method
    const { data: urlData } = supabase
      .storage
      .from('listing-images')
      .getPublicUrl(uploadData.path)

    // Validate the URL looks right
    if (!urlData.publicUrl.includes('/listing-images/')) {
      throw new Error('Generated URL is missing bucket name')
    }

    urls.push(urlData.publicUrl)
  }

  return urls
}