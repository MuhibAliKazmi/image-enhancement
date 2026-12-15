import { useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'

import type { MethodId } from '../../types/enhancement'
import styles from './HistogramChart.module.css'

const ORIGINAL_COLOR = '#9aa7b8'

const METHOD_COLORS: Record<MethodId, string> = {
  linear: '#5b9bd5',
  histogram: '#e05a4f',
  clahe: '#4caf7d',
}

const BINS = 256
const HEIGHT = 100
const TOP = 4
const BOTTOM = 96

function toBins(values: number[]): number[] {
  const bins = new Array<number>(BINS).fill(0)
  for (let i = 0; i < Math.min(values.length, BINS); i += 1) {
    const value = values[i]
    bins[i] = Number.isFinite(value) && value > 0 ? value : 0
  }
  return bins
}

function totalOf(bins: number[]): number {
  return bins.reduce((sum, count) => sum + count, 0)
}

function areaPath(bins: number[], peak: number): string {
  const scale = peak > 0 ? 1 : 0
  const parts = [`M0,${BOTTOM}`]
  for (let i = 0; i < BINS; i += 1) {
    const y = BOTTOM - (bins[i] * scale * (BOTTOM - TOP)) / (peak || 1)
    parts.push(`L${i + 0.5},${y.toFixed(2)}`)
  }
  parts.push(`L${BINS},${BOTTOM} Z`)
  return parts.join(' ')
}

function percent(count: number, total: number): string {
  if (total <= 0) {
    return '0.00'
  }
  return ((count / total) * 100).toFixed(2)
}

type HistogramChartProps = {
  original?: number[]
  enhanced?: number[]
  method?: MethodId
}

export function HistogramChart({
  original = [],
  enhanced = [],
  method = 'clahe',
}: HistogramChartProps) {
  const enhancedColor = METHOD_COLORS[method]
  const [hovered, setHovered] = useState<number | null>(null)

  const originalBins = toBins(original)
  const enhancedBins = toBins(enhanced)
  const originalTotal = totalOf(originalBins)
  const enhancedTotal = totalOf(enhancedBins)

  let peakBin = 0
  let peakEnhanced = enhancedBins[0]
  for (let i = 1; i < BINS; i += 1) {
    if (enhancedBins[i] > peakEnhanced) {
      peakEnhanced = enhancedBins[i]
      peakBin = i
    }
  }

  const sharedPeak = Math.max(...originalBins, ...enhancedBins)
  const displayBin = hovered ?? peakBin

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width <= 0) {
      return
    }
    const bin = Math.floor(((event.clientX - rect.left) / rect.width) * BINS)
    setHovered(Math.max(0, Math.min(BINS - 1, bin)))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = hovered ?? peakBin
    let next: number | null = null
    if (event.key === 'ArrowLeft') {
      next = Math.max(0, current - 1)
    } else if (event.key === 'ArrowRight') {
      next = Math.min(BINS - 1, current + 1)
    } else if (event.key === 'Home') {
      next = 0
    } else if (event.key === 'End') {
      next = BINS - 1
    }
    if (next !== null) {
      event.preventDefault()
      setHovered(next)
    }
  }

  const hasData = originalTotal > 0 || enhancedTotal > 0

  return (
    <div className={styles.chart}>
      <div className={styles.head}>
        <span>Histogram comparison</span>
        <span className={styles.legend} aria-hidden="true">
          <span className={styles.legendItem}>
            <span
              className={styles.dot}
              style={{ background: ORIGINAL_COLOR }}
            />
            Original
          </span>
          <span className={styles.legendItem}>
            <span
              className={styles.dot}
              style={{ background: enhancedColor }}
            />
            Enhanced
          </span>
        </span>
      </div>

      {hasData ? (
        <>
          <div
            className={styles.svgWrap}
            tabIndex={0}
            role="group"
            aria-label="Histogram chart. Move the mouse or use the left and right arrow keys to inspect an intensity value."
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => {
              if (hovered === null) {
                setHovered(peakBin)
              }
            }}
            onBlur={() => setHovered(null)}
            onKeyDown={handleKeyDown}
          >
            <svg
              className={styles.chartSvg}
              viewBox={`0 0 ${BINS} ${HEIGHT}`}
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d={areaPath(originalBins, sharedPeak)}
                fill={ORIGINAL_COLOR}
                fillOpacity={0.35}
                stroke={ORIGINAL_COLOR}
                strokeWidth={1.2}
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={areaPath(enhancedBins, sharedPeak)}
                fill={enhancedColor}
                fillOpacity={0.35}
                stroke={enhancedColor}
                strokeWidth={1.2}
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1={displayBin + 0.5}
                y1={TOP}
                x2={displayBin + 0.5}
                y2={BOTTOM}
                stroke="var(--color-text)"
                strokeOpacity={0.45}
                strokeWidth={0.8}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <div className={styles.ticks} aria-hidden="true">
            <span>0</span>
            <span>64</span>
            <span>128</span>
            <span>192</span>
            <span>255</span>
          </div>
          <p className={styles.readout} aria-live="polite">
            Intensity {displayBin} · Original{' '}
            {originalBins[displayBin].toLocaleString()} (
            {percent(originalBins[displayBin], originalTotal)}%) · Enhanced{' '}
            {enhancedBins[displayBin].toLocaleString()} (
            {percent(enhancedBins[displayBin], enhancedTotal)}%)
          </p>
        </>
      ) : (
        <p className={styles.empty}>No histogram data for this result.</p>
      )}
    </div>
  )
}
