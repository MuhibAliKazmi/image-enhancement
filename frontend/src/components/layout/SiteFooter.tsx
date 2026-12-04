import styles from './SiteFooter.module.css'

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div>
          <p className={styles.brandName}>Low-Light Lab</p>
          <p className={styles.tagline}>
            A comparative study of classical low-light enhancement, from the Python
            pipeline to an interactive workbench.
          </p>
        </div>

        <div>
          <p className={styles.label}>Pipeline</p>
          <p className={styles.text}>
            Grayscale input → one of three classical methods → before / after
            comparison
          </p>
        </div>

        <div>
          <p className={styles.label}>Project</p>
          <p className={styles.text}>Built by Muhib Ali Kazmi</p>
          <a
            className={styles.link}
            href="https://github.com/MuhibAliKazmi/image-enhancement"
            target="_blank"
            rel="noopener noreferrer"
          >
            Source on GitHub
          </a>
        </div>

        <p className={styles.legal}>
          Python · OpenCV · React + Vite — no learned models, no external AI
          services.
        </p>
      </div>
    </footer>
  )
}
