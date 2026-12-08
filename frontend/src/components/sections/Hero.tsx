import styles from './Hero.module.css'

const HIGHLIGHTS = ['Grayscale pipeline', '3 classical methods', 'Runs locally']

function ComparisonPreview() {
  return (
    <figure className={styles.preview}>
      <div className={styles.frame} aria-hidden="true">
        <div className={`${styles.scene} ${styles.before}`} />
        <div className={`${styles.scene} ${styles.after}`} />
        <span className={styles.labelLeft}>Original</span>
        <span className={styles.labelRight}>CLAHE</span>
        <span className={styles.divider}>
          <span className={styles.handle}>
            <svg
              width="14"
              height="14"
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
      </div>
      <figcaption>
        Illustration of the before / after comparison. Upload your own image in
        the workbench below to see a real result.
      </figcaption>
    </figure>
  )
}

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`container ${styles.inner}`}>
        <div className={styles.copy}>
          <p className="eyebrow">Classical methods · OpenCV</p>
          <h1 id="hero-title" className={styles.title}>
            Pull detail out of the <span className={styles.highlight}>dark</span>.
          </h1>
          <p className={styles.lead}>
            An interactive workbench for three non-learning low-light enhancement
            techniques. Upload a night image, run it through the Python pipeline, and
            judge the result with your eyes — not a black box.
          </p>

          <ul className={styles.chips} aria-label="Project highlights">
            {HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className={styles.chip}>
                {highlight}
              </li>
            ))}
          </ul>

          <p className={styles.note}>
            <span className={styles.noteDot} aria-hidden="true" />
            Upload any night image and run the three classical methods locally.
          </p>
        </div>

        <ComparisonPreview />
      </div>
    </section>
  )
}
