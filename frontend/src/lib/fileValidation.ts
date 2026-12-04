/** Upload constraints shared by the picker and the Python API. */
export const MAX_FILE_BYTES = 16 * 1024 * 1024

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'bmp', 'tif', 'tiff']

export const ACCEPT_ATTRIBUTE =
  'image/jpeg,image/png,image/bmp,image/tiff,.jpg,.jpeg,.png,.bmp,.tif,.tiff'

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot + 1).toLowerCase()
}

/**
 * Returns a human-readable problem description, or null when the file is
 * acceptable. The API decodes the actual bytes, so this only screens out
 * obviously unsupported files before an upload is attempted.
 */
export function validateImageFile(file: File): string | null {
  if (file.size === 0) {
    return 'That file is empty. Choose an image with content.'
  }

  if (file.size > MAX_FILE_BYTES) {
    return `That image is ${formatFileSize(file.size)}. The limit is ${formatFileSize(
      MAX_FILE_BYTES,
    )}.`
  }

  if (!ALLOWED_EXTENSIONS.includes(fileExtension(file.name))) {
    return 'Unsupported file type. Choose a JPEG, PNG, BMP, or TIFF image.'
  }

  return null
}
