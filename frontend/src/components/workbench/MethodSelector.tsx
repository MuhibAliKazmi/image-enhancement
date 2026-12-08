import { ENHANCEMENT_METHODS } from '../../data/methods'
import type { MethodId } from '../../types/enhancement'
import styles from './MethodSelector.module.css'

const HINTS: Record<MethodId, string> = {
  linear: 'Fixed brightness offset',
  histogram: 'Global CDF remap',
  clahe: 'Local tiles, clipped',
}

type MethodSelectorProps = {
  value: MethodId
  onChange: (method: MethodId) => void
}

export function MethodSelector({ value, onChange }: MethodSelectorProps) {
  return (
    <fieldset className={styles.group}>
      <legend className="visually-hidden">Enhancement method</legend>
      <div className={styles.options}>
        {ENHANCEMENT_METHODS.map((method) => {
          const isSelected = method.id === value
          return (
            <label
              key={method.id}
              className={`${styles.option} ${isSelected ? styles.selected : ''}`}
            >
              <input
                className={styles.radio}
                type="radio"
                name="enhancement-method"
                value={method.id}
                checked={isSelected}
                onChange={() => onChange(method.id)}
              />
              <span className={styles.indicator} aria-hidden="true" />
              <span className={styles.body}>
                <span className={styles.name}>{method.name}</span>
                <span className={styles.hint}>{HINTS[method.id]}</span>
              </span>
              <span className={styles.index} aria-hidden="true">
                {method.index}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
