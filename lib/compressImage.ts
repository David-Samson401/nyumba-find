export async function compressImage(file: File): Promise<Blob> {
  const image = await createImageBitmap(file)

  let { width, height } = image
  const MAX = 1920
  if (width > MAX || height > MAX) {
    const ratio = Math.min(MAX / width, MAX / height)
    width = Math.round(width * ratio)
    height = Math.round(height * ratio)
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(image, 0, 0, width, height)
  image.close()

  let quality = 0.8
  let blob: Blob | null = null
  do {
    blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => resolve(b!), 'image/jpeg', quality)
    )
    quality -= 0.1
  } while (blob && blob.size > 250 * 1024 && quality > 0.3)

  return blob!
}
