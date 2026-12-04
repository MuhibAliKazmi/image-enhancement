import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiError, enhanceImage, type EnhanceOptions } from '../lib/api'
import type { EnhancementResult } from '../types/enhancement'

export type EnhancementStatus = 'idle' | 'processing' | 'success' | 'error'

function messageFor(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return 'Something went wrong while enhancing the image.'
}

export function useEnhancement() {
  const [result, setResult] = useState<EnhancementResult | null>(null)
  const [status, setStatus] = useState<EnhancementStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const reset = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    setResult(null)
    setStatus('idle')
    setError(null)
  }, [])

  const run = useCallback(async (file: File, options: EnhanceOptions) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    setStatus('processing')
    setResult(null)
    setError(null)

    try {
      const data = await enhanceImage(file, options, controller.signal)
      if (controller.signal.aborted) {
        return
      }
      setResult(data)
      setStatus('success')
    } catch (caught) {
      if (controller.signal.aborted) {
        return
      }
      setError(messageFor(caught))
      setStatus('error')
    }
  }, [])

  // Abort any in-flight request when the workbench unmounts.
  useEffect(() => {
    return () => controllerRef.current?.abort()
  }, [])

  return { result, status, error, run, reset }
}
