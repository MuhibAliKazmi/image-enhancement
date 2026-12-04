import type { ImageStats } from '../../types/enhancement'
import styles from './StatsComparison.module.css'

const ROWS: {
  key: keyof ImageStats
  label: string
  format: (value: number) => string
}[] = [
  { key: 'mean', label: 'Mean', format: (value) => value.toFixed(2) },
  { key: 'stdDev', label: 'Std dev', format: (value) => value.toFixed(2) },
  { key: 'min', label: 'Min', format: (value) => String(value) },
  { key: 'max', label: 'Max', format: (value) => String(value) },
  {
    key: 'clippedPct',
    label: 'Clipped',
    format: (value) => `${value.toFixed(2)}%`,
  },
]

type StatsComparisonProps = {
  original: ImageStats
  enhanced: ImageStats
}

export function StatsComparison({
  original,
  enhanced,
}: StatsComparisonProps) {
  return (
    <div className={styles.stats}>
      <div className={`${styles.row} ${styles.head}`} aria-hidden="true">
        <span>Metric</span>
        <span>Original</span>
        <span>Enhanced</span>
      </div>
      {ROWS.map((row) => (
        <div className={styles.row} key={row.key}>
          <span className={styles.label}>{row.label}</span>
          <span className={styles.value}>{row.format(original[row.key])}</span>
          <span className={`${styles.value} ${styles.enhanced}`}>
            {row.format(enhanced[row.key])}
          </span>
        </div>
      ))}
    </div>
  )
}
