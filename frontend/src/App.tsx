import { SiteFooter } from './components/layout/SiteFooter'
import { Workbench } from './components/sections/Workbench'
import styles from './App.module.css'

function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <main id="main" className={styles.main}>
        <Workbench />
      </main>
      <SiteFooter />
    </>
  )
}

export default App
