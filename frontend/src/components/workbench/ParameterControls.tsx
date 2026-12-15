import type { EnhancementParams, MethodId } from '../../types/enhancement'
import styles from './ParameterControls.module.css'

const TILE_OPTIONS = [2, 4, 6, 8, 12, 16]

type ParameterControlsProps = {
  method: MethodId
  params: EnhancementParams
  onChange: (patch: Partial<EnhancementParams>) => void
}

export function ParameterControls({
  method,
  params,
  onChange,
}: ParameterControlsProps) {
  if (method === 'histogram') {
    return <p className={styles.note}>No settings for this method.</p>
  }

  if (method === 'linear') {
    return (
      <div className={styles.controls}>
        <div className={styles.control}>
          <div className={styles.row}>
            <label htmlFor="beta">Brightness offset</label>
            <output htmlFor="beta" className={styles.value}>
              +{params.beta}
            </output>
          </div>
          <input
            id="beta"
            type="range"
            min={0}
            max={255}
            step={1}
            value={params.beta}
            onChange={(event) => onChange({ beta: Number(event.target.value) })}
          />
        </div>
      </div>
    )
  }

  return (
    <div className={styles.controls}>
      <div className={styles.control}>
        <div className={styles.row}>
          <label htmlFor="clip-limit">Clip limit</label>
          <output htmlFor="clip-limit" className={styles.value}>
            {params.clipLimit.toFixed(1)}
          </output>
        </div>
        <input
          id="clip-limit"
          type="range"
          min={0.5}
          max={10}
          step={0.1}
          value={params.clipLimit}
          onChange={(event) =>
            onChange({ clipLimit: Number(event.target.value) })
          }
        />
      </div>

      <div className={styles.control}>
        <div className={styles.row}>
          <label htmlFor="tile-grid">Tile grid</label>
          <span className={styles.value}>
            {params.tileGridSize} × {params.tileGridSize}
          </span>
        </div>
        <select
          id="tile-grid"
          value={params.tileGridSize}
          onChange={(event) =>
            onChange({ tileGridSize: Number(event.target.value) })
          }
        >
          {TILE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size} × {size}
            </option>
          ))}
                </select>
      </div>
    </div>
  )}
