import { useState } from 'react'

import { buildResultFilename, downloadDataUrl } from '../../lib/download'
import type { AllMethodEntry } from '../../types/enhancement'
import { DownloadIcon } from '../ui/icons'
import styles from './AllMethodsComparison.module.css'

const SERIES_COLORS = ['#9aa7b8', '#5b9bd5', '#e05a4f', '#4caf7d'] as const

type AllMethodsComparisonProps = {
  entries: AllMethodEntry[]
  sourceFilename: string
}

function toBins(values: number[] | undefined): number[] {
  const bins = new Array<number>(256).fill(0)
  const source = values ?? []
  for (let i = 0; i < Math.min(source.length, 256); i += 1) {
    const value = source[i]
    bins[i] = Number.isFinite(value) && value > 0 ? value : 0
  }
  return bins
}

function linePath(bins: number[], peak: number): string {
  const parts: string[] = []
  for (let i = 0; i < 256; i += 1) {
    const y = 96 - (bins[i] / (peak || 1)) * 92
    parts.push(`${i === 0 ? 'M' : 'L'}${i + 0.5},${y.toFixed(2)}`)
  }
  return parts.join(' ')
}

export function AllMethodsComparison({
  entries,
  sourceFilename,
}: AllMethodsComparisonProps) {
  const [failedId, setFailedId] = useState<string | null>(null)

  if (!entries || entries.length === 0) {
    return null
  }

  const allBins = entries.map((entry) => toBins(entry.histogram))
  let sharedPeak = 0
  for (const bins of allBins) {
    for (const count of bins) {
      if (count > sharedPeak) {
        sharedPeak = count
      }
    }
  }

  const handleDownload = (entry: AllMethodEntry) => {
    try {
      downloadDataUrl(
        entry.image,
        buildResultFilename(sourceFilename, entry.id),
      )
      setFailedId(null)
    } catch {
      setFailedId(entry.id)
    }
  }

  return (
    <section className={styles.section} aria-label="All methods comparison">
      <div className={styles.head}>
        <h4>Compare all methods</h4>
        <span className={styles.note}>
          Same image, all three methods (default settings)
        </span>
      </div>

      <div className={styles.grid}>
        {entries.map((entry) => (
          <figure className={styles.card} key={entry.id}>
            <div className={styles.imageWrap}>
              <img src={entry.image} alt={entry.name} />
            </div>
            <figcaption className={styles.caption}>
              <span className={styles.cardTitle} title={entry.name}>
                {entry.name}
              </span>
              <span className={styles.cardStats}>
                mean {entry.stats.mean.toFixed(1)} · std{' '}
                {entry.stats.stdDev.toFixed(1)}
              </span>
              <button
                type="button"
                className={styles.download}
                onClick={() => handleDownload(entry)}
                aria-label={`Download ${entry.name} PNG`}
              >
                <DownloadIcon width={14} height={14} />
                PNG
              </button>
              {failedId === entry.id ? (
                <span className={styles.error} role="alert">
                  Download failed. Run Enhance again.
                </span>
              ) : null}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className={styles.overlay}>
        <div className={styles.overlayHead}>
          <span>Overlaid histograms (all 4)</span>
          <span className={styles.legend} aria-hidden="true">
            {entries.map((entry, index) => (
              <span className={styles.legendItem} key={entry.id}>
                <span
                  className={styles.dot}
                  style={{ background: SERIES_COLORS[index] }}
                />
                {entry.name}
              </span>
            ))}
          </span>
        </div>
        <div className={styles.svgWrap}>
          <svg
            className={styles.chartSvg}
            viewBox="0 0 256 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            {entries.map((entry, index) => (
              <path
                key={entry.id}
                d={linePath(allBins[index], sharedPeak)}
                fill="none"
                stroke={SERIES_COLORS[index]}
                strokeWidth={0.9}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        </div>
        <div className={styles.ticks} aria-hidden="true">
          <span>0</span>
          <span>64</span>
          <span>128</span>
          <span>192</span>
          <span>255</span>
        </div>
      </div>
    </section>
  )
}
