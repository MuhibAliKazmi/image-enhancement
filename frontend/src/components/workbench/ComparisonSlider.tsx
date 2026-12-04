import { useEffect, useState, type CSSProperties } from 'react'

import styles from './ComparisonSlider.module.css'

type ComparisonSliderProps = {
  originalSrc: string
  enhancedSrc: string
  width: number
  height: number
}

/**
 * Original on the left, enhanced on the right. The divider position is driven
 * by a full-size range input, so dragging, clicking, and arrow keys all work
 * and screen readers announce the current position.
 */
export function ComparisonSlider({
  originalSrc,
  enhancedSrc,
  width,
  height,
}: ComparisonSliderProps) {
  const [position, setPosition] = useState(50)

  useEffect(() => {
    setPosition(50)
  }, [originalSrc, enhancedSrc])

  const enhancedLayerStyle: CSSProperties = {
    clipPath: `inset(0 0 0 ${position}%)`,
  }

  return (
    <figure className={styles.wrapper}>
      <div
        className={styles.frame}
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <img
          className={styles.image}
          src={originalSrc}
          alt="Original grayscale image"
          draggable={false}
        />
        <div className={styles.enhancedLayer} style={enhancedLayerStyle}>
          <img
            className={styles.image}
            src={enhancedSrc}
            alt="Enhanced result"
            draggable={false}
          />
        </div>

        <span className={styles.labelLeft} aria-hidden="true">
          Original
        </span>
        <span className={styles.labelRight} aria-hidden="true">
          Enhanced
        </span>

        <span
          className={styles.divider}
          style={{ left: `${position}%` }}
          aria-hidden="true"
        >
          <span className={styles.handle}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 8-4 4 4 4" />
              <path d="m15 8 4 4-4 4" />
            </svg>
          </span>
        </span>

        <input
          className={styles.range}
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          aria-label="Comparison divider position"
          aria-valuetext={`${Math.round(position)} percent`}
          onChange={(event) => setPosition(Number(event.target.value))}
        />
      </div>

      <figcaption className={styles.caption}>
        <span>Drag the divider or use the arrow keys to compare.</span>
        <button
          type="button"
          className={styles.reset}
          onClick={() => setPosition(50)}
        >
          Reset view
        </button>
      </figcaption>
    </figure>
  )
}
