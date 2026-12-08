import type {
  EnhancementParams,
  EnhancementResult,
  MethodId,
} from '../types/enhancement'

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export type EnhanceOptions = {
  method: MethodId
  params: EnhancementParams
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json()
    if (
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof payload.error === 'string'
    ) {
      return payload.error
    }
  } catch {
    // The server did not send JSON; fall back to the status text below.
  }
  return response.statusText || `The server returned ${response.status}.`
}

export async function enhanceImage(
  file: File,
  { method, params }: EnhanceOptions,
  signal?: AbortSignal,
): Promise<EnhancementResult> {
  const body = new FormData()
  body.append('image', file)
  body.append('method', method)

  if (method === 'linear') {
    body.append('beta', String(params.beta))
  }
  if (method === 'clahe') {
    body.append('clipLimit', String(params.clipLimit))
    body.append('tileGridSize', String(params.tileGridSize))
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/enhance`, {
      method: 'POST',
      body,
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(
      'Could not reach the enhancement server. Make sure the Python API is running on port 8000.',
    )
  }

  if (!response.ok) {
    if (response.status === 502 || response.status === 503) {
      throw new ApiError(
        'Could not reach the enhancement server. Make sure the Python API is running on port 8000 (python3 src/api.py).',
        response.status,
      )
    }
    throw new ApiError(await readErrorMessage(response), response.status)
  }

  return (await response.json()) as EnhancementResult
}
