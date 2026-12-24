import { useEffect, useRef, useState } from 'react'
import { LogIn, Menu, PanelLeftClose, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Brand, BrandMark } from '@/components/Brand'
import { navigation } from '@/constants/navigation'
import styles from './MainLayout.module.css'

const entries = Object.values(navigation)

function Navigation({ id, compact = false, onNavigate }: { id?: string; compact?: boolean; onNavigate?: () => void }) {
  return (
    <nav id={id} className={styles.nav} aria-label="Main navigation">
      {entries.map(({ label, path, icon: Icon }) => (
        <NavLink key={path} to={path} end title={compact ? label : undefined} aria-label={label} onClick={onNavigate}
          className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
          <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
          {!compact && <span>{label}</span>}
        </NavLink>
      ))}
    </nav>
  )
}

function SignInLink({ compact = false }: { compact?: boolean }) {
  return (
    <div className={styles.sidebarFooter}>
      <Link to="/login" className={styles.navLink} aria-label="Sign in" title={compact ? 'Sign in' : undefined}>
        <LogIn size={19} strokeWidth={1.75} aria-hidden="true" />
        {!compact && <span>Sign in</span>}
      </Link>
    </div>
  )
}

export function MainLayout() {
  const [compact, setCompact] = useState(false)
  const [hoverExpanded, setHoverExpanded] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const { pathname } = useLocation()
  const currentPage = entries.find(entry => entry.path === pathname.replace(/\/$/, ''))
  const showLabels = !compact || hoverExpanded

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 761px)')
    function handleLayoutChange(event: MediaQueryListEvent) {
      if (event.matches) drawer.current?.close()
      setHoverExpanded(false)
    }
    desktop.addEventListener('change', handleLayoutChange)
    return () => desktop.removeEventListener('change', handleLayoutChange)
  }, [])

  useEffect(() => {
    drawer.current?.close()
    document.title = currentPage ? `${currentPage.label} | ComHub` : 'ComHub'
  }, [pathname, currentPage])

  useEffect(() => {
    if (!hoverExpanded) return

    function dismissHover(event: KeyboardEvent) {
      if (event.key === 'Escape') setHoverExpanded(false)
    }

    window.addEventListener('keydown', dismissHover)
    return () => window.removeEventListener('keydown', dismissHover)
  }, [hoverExpanded])

  function expandSidebar() {
    setCompact(false)
    setHoverExpanded(false)
  }

  function toggleSidebar() {
    if (compact) expandSidebar()
    else setCompact(true)
  }

  return (
    <div className={`${styles.shell} ${compact ? styles.compact : ''}`}>
      <a className={styles.skip} href="#main-content">Skip to content</a>
      <aside className={`${styles.sidebar} ${hoverExpanded ? styles.hoverExpanded : ''} ${!showLabels ? styles.iconOnly : ''}`}
        onPointerEnter={event => {
          if (compact && event.pointerType === 'mouse') setHoverExpanded(true)
        }}
        onPointerLeave={() => setHoverExpanded(false)}
        onClick={event => {
          if (compact && event.target instanceof Element && !event.target.closest('a, button')) expandSidebar()
        }}>
        <div className={styles.brandRow}>
          {!compact && <Brand />}
          <button className={compact ? styles.expandButton : `${styles.iconButton} ${styles.sidebarToggle}`} type="button"
            aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'} aria-controls="sidebar-navigation"
            aria-expanded={showLabels} title={compact ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={toggleSidebar}>
            {compact
              ? <><BrandMark />{showLabels && <span>ComHub</span>}</>
              : <PanelLeftClose size={18} aria-hidden="true" />}
          </button>
        </div>
        <Navigation id="sidebar-navigation" compact={!showLabels} onNavigate={compact ? expandSidebar : undefined} />
        <SignInLink compact={!showLabels} />
      </aside>

      <dialog className={styles.drawer} ref={drawer} aria-label="Main navigation">
        <div className={styles.drawerHeader}>
          <Brand />
          <button className={styles.iconButton} type="button" aria-label="Close navigation" onClick={() => drawer.current?.close()}>
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        <Navigation onNavigate={() => drawer.current?.close()} />
        <SignInLink />
      </dialog>

      <div className={styles.workspace}>
        <header className={styles.mobileHeader}>
          <Brand />
          <button className={styles.iconButton} type="button" aria-label="Open navigation" aria-haspopup="dialog"
            onClick={() => drawer.current?.showModal()}>
            <Menu size={21} aria-hidden="true" />
          </button>
        </header>
        <main id="main-content" tabIndex={-1} className={styles.content}><Outlet /></main>
      </div>
    </div>
  )
}
