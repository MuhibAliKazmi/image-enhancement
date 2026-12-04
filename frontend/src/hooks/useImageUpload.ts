import { useCallback, useEffect, useState } from 'react'

import { validateImageFile } from '../lib/fileValidation'

export type SelectedImage = {
  file: File
  /** Object URL pointing at the local file, revoked when replaced or cleared. */
  url: string
}

export function useImageUpload() {
  const [image, setImage] = useState<SelectedImage | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Release the previous preview URL whenever the image changes or the
  // component unmounts. Without this, every replaced upload leaks a blob.
  useEffect(() => {
    if (!image) {
      return
    }
    return () => URL.revokeObjectURL(image.url)
  }, [image])

  const selectFile = useCallback((file: File) => {
    const message = validateImageFile(file)
    if (message) {
      setError(message)
      return
    }
    setError(null)
    setImage({ file, url: URL.createObjectURL(file) })
  }, [])

  const clear = useCallback(() => {
    setError(null)
    setImage(null)
  }, [])

  return { image, error, selectFile, clear }
}
