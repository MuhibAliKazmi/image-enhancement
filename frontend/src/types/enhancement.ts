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
  /** 256 pixel counts, one for each intensity 0-255. */
  histogram: number[]
}

export type AllMethodEntry = {
  id: MethodId | 'original'
  name: string
  /** PNG data URL returned by the API. */
  image: string
  stats: ImageStats
  /** 256 pixel counts, one for each intensity 0-255. */
  histogram: number[]
  params?: Record<string, number>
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
  /** Original + all 3 methods, for the 4-way comparison section. */
  allMethods?: AllMethodEntry[]
  elapsedMs: number
}
