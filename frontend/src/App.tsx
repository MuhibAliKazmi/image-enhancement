import { SiteFooter } from './components/layout/SiteFooter'
import { SiteHeader } from './components/layout/SiteHeader'
import { Hero } from './components/sections/Hero'
import { MethodsOverview } from './components/sections/MethodsOverview'
import { Workbench } from './components/sections/Workbench'
import styles from './App.module.css'

function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className={styles.main}>
        <Hero />
        <Workbench />
        <MethodsOverview />
      </main>
      <SiteFooter />
    </>
  )
}

export default App
