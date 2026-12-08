import styles from './SiteHeader.module.css'

function BrandMark() {
  return (
    <svg
      className={styles.mark}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="9"
        fill="rgba(242, 180, 92, 0.1)"
        stroke="rgba(242, 180, 92, 0.42)"
      />
      <circle cx="15" cy="16" r="6.5" stroke="#f2b45c" strokeWidth="1.4" />
      <path d="M15 9.5a6.5 6.5 0 0 1 0 13Z" fill="#f2b45c" />
    </svg>
  )
}

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <a className={styles.brand} href="#main" aria-label="Low-Light Lab — home">
          <BrandMark />
          <span className={styles.brandText}>
            <span className={styles.brandName}>Low-Light Lab</span>
            <span className={styles.brandTagline}>Classical enhancement</span>
          </span>
        </a>

        <nav className={styles.nav} aria-label="Sections">
          <a className={styles.navLink} href="#workbench">
            Workbench
          </a>
          <a className={styles.navLink} href="#methods">
            Methods
          </a>
        </nav>

        <p className={styles.status}>
          <span className={styles.statusDot} aria-hidden="true" />
          Foundation build
        </p>
      </div>
    </header>
  )
}
