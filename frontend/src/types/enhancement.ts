export type MethodId = 'linear' | 'histogram' | 'clahe'

export type EnhancementParams = {
  beta: number
  clipLimit: number
  tileGridSize: number
}

export type ImageStats = {
  mean: number
  stdDev: number
  min: number
  max: number
  clippedPct: number
}

export type RenderedImage = {
  /** PNG data URL returned by the API. */
  image: string
  stats: ImageStats
}

export type EnhancementResult = {
  source: {
    filename: string
    width: number
    height: number
    resized: boolean
  }
  method: {
    id: MethodId
    name: string
    params: Record<string, number>
  }
  original: RenderedImage
  enhanced: RenderedImage
  elapsedMs: number
}
