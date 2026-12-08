/** Build a filesystem-safe name such as `nile_at_night_clahe.png`. */
export function buildResultFilename(
  sourceFilename: string,
  method: string,
): string {
  const stem = sourceFilename.replace(/\.[^.]+$/, '') || 'image'
  const safeStem =
    stem
      .replace(/[^a-z0-9-_]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'image'
  return `${safeStem}_${method}.png`
}

/**
 * Convert a PNG data URL from the API into a Blob and trigger a browser
 * download. Object URLs are revoked shortly after the click so repeated
 * downloads do not accumulate memory.
 */
export function downloadDataUrl(dataUrl: string, filename: string): void {
  const commaIndex = dataUrl.indexOf(',')
  const header = dataUrl.slice(0, commaIndex)
  const payload = dataUrl.slice(commaIndex + 1)

  if (commaIndex === -1 || !header.startsWith('data:image/') || !payload) {
    throw new Error('The result image is not available for download.')
  }

  const mime = header.slice('data:'.length).split(';')[0] || 'image/png'
  const binary = atob(payload)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mime }))
  const anchor = document.createElement('a')
  anchor.href = blobUrl
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
}
