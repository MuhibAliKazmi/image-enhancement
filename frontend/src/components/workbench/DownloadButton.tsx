import { useState } from 'react'

import { buildResultFilename, downloadDataUrl } from '../../lib/download'
import type { MethodId } from '../../types/enhancement'
import { DownloadIcon } from '../ui/icons'
import styles from './DownloadButton.module.css'

type DownloadButtonProps = {
  dataUrl: string
  sourceFilename: string
  method: MethodId
}

export function DownloadButton({
  dataUrl,
  sourceFilename,
  method,
}: DownloadButtonProps) {
  const [failed, setFailed] = useState(false)

  const handleDownload = () => {
    try {
      downloadDataUrl(
        dataUrl,
        buildResultFilename(sourceFilename, method),
      )
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.button}
        onClick={handleDownload}
      >
        <DownloadIcon width={16} height={16} />
        Download PNG
      </button>
      {failed ? (
        <span className={styles.error} role="alert">
          The download could not be started. Try running the enhancement again.
        </span>
      ) : null}
    </div>
  )
}
