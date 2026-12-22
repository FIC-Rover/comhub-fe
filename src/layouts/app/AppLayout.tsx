import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useMatch } from 'react-router'
import Header from '../../components/navigation/Header'
import Sidebar from '../../components/navigation/Sidebar'
import { paths } from '../../constants/paths'
import { isResourceSlug } from '../../constants/resources'
import { useRecentResources } from '../../hooks/useRecentResources'
import styles from './AppLayout.module.css'

export default function AppLayout() {
  const { pathname } = useLocation()
  const match = useMatch(`${paths.resources}/:slug`)
  const slug = match?.params.slug
  const recent = useRecentResources(isResourceSlug(slug) ? slug : undefined)
  const [navigationOpen, setNavigationOpen] = useState(false)
  const navigationButton = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])

  function closeNavigation() {
    setNavigationOpen(false)
  }

  return (
    <div
      className={styles.shell}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && navigationOpen) {
          closeNavigation()
          navigationButton.current?.focus()
        }
      }}
    >
      <a href="#main-content" className={styles.skipLink}>Skip to content</a>
      <Header
        navigationOpen={navigationOpen}
        navigationButton={navigationButton}
        onToggleNavigation={() => setNavigationOpen(!navigationOpen)}
        onCloseNavigation={closeNavigation}
      />
      <div className={styles.workspace}>
        <Sidebar open={navigationOpen} onNavigate={closeNavigation} />
        <main id="main-content" className={styles.main} ref={main} tabIndex={-1}>
          <Outlet context={recent} />
        </main>
      </div>
    </div>
  )
}
