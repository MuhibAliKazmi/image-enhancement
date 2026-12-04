import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react'

import type { SelectedImage } from '../../hooks/useImageUpload'
import {
  ACCEPT_ATTRIBUTE,
  formatFileSize,
  MAX_FILE_BYTES,
} from '../../lib/fileValidation'
import { UploadIcon } from '../ui/icons'
import styles from './ImageUploader.module.css'

type ImageUploaderProps = {
  image: SelectedImage | null
  error: string | null
  onSelect: (file: File) => void
  onClear: () => void
}

export function ImageUploader({
  image,
  error,
  onSelect,
  onClear,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => {
    setLocalError(null)
  }, [image])

  const openPicker = () => inputRef.current?.click()

  const acceptFiles = (files: FileList | null) => {
    if (!files || files.length === 0) {
      return
    }
    if (files.length > 1) {
      setLocalError('Upload one image at a time.')
      return
    }
    setLocalError(null)
    onSelect(files[0])
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFiles(event.target.files)
    // Reset so choosing the same file again still fires a change event.
    event.target.value = ''
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const next = event.relatedTarget
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    acceptFiles(event.dataTransfer.files)
  }

  const visibleError = localError ?? error

  return (
    <div className={styles.uploader}>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        onChange={handleInputChange}
        className={styles.input}
        tabIndex={-1}
      />

      {image ? (
        <div className={styles.selected}>
          <div className={styles.thumbWrap}>
            <img
              className={styles.thumb}
              src={image.url}
              alt={`Preview of ${image.file.name}`}
            />
          </div>
          <div className={styles.meta}>
            <p className={styles.filename} title={image.file.name}>
              {image.file.name}
            </p>
            <p className={styles.fileMeta}>
              {formatFileSize(image.file.size)} · local preview
            </p>
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={openPicker}
            >
              Replace
            </button>
            <button
              type="button"
              className={styles.ghostButton}
              onClick={onClear}
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''}`}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <UploadIcon width={22} height={22} />
          </span>
          <p className={styles.dropTitle}>Drop an image here</p>
          <p className={styles.dropHint}>or choose a file from your device</p>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={openPicker}
          >
            Browse files
          </button>
          <p className={styles.constraints}>
            JPEG, PNG, BMP, or TIFF · up to {formatFileSize(MAX_FILE_BYTES)}
          </p>
        </div>
      )}

      {visibleError ? (
        <p className={styles.error} role="alert">
          {visibleError}
        </p>
      ) : null}
    </div>
  )
}
