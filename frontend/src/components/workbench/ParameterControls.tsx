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
    return (
      <p className={styles.note}>
        No parameters — the mapping is derived from the whole image&rsquo;s
        cumulative distribution.
      </p>
    )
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
            aria-describedby="beta-hint"
            onChange={(event) => onChange({ beta: Number(event.target.value) })}
          />
          <p id="beta-hint" className={styles.hint}>
            Values above {255 - params.beta} clip to white with a saturating
            add.
          </p>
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
          aria-describedby="clip-hint"
          onChange={(event) =>
            onChange({ clipLimit: Number(event.target.value) })
          }
        />
        <p id="clip-hint" className={styles.hint}>
          Higher limits raise local contrast and amplify noise.
        </p>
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
        <p className={styles.hint}>
          Smaller tiles adapt more locally; larger tiles behave closer to a
          global equalization.
        </p>
      </div>
    </div>
  )
}
