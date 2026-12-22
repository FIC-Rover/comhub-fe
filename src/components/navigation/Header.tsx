import type { RefObject } from 'react'
import { Menu } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '../../constants/paths'
import AvatarMenu from '../account/AvatarMenu'
import Brand from '../brand/Brand'
import styles from './Header.module.css'

interface HeaderProps {
  navigationOpen: boolean
  navigationButton: RefObject<HTMLButtonElement | null>
  onToggleNavigation: () => void
  onCloseNavigation: () => void
}

export default function Header({
  navigationOpen,
  navigationButton,
  onToggleNavigation,
  onCloseNavigation,
}: HeaderProps) {
  return (
    <header className={styles.header}>
      <button
        type="button"
        ref={navigationButton}
        className={styles.navigationButton}
        aria-label="Main navigation"
        aria-expanded={navigationOpen}
        aria-controls="main-navigation"
        onClick={onToggleNavigation}
      >
        <Menu size={22} aria-hidden="true" />
      </button>
      <Link to={paths.dashboard} className={styles.brandLink} onClick={onCloseNavigation}>
        <Brand />
      </Link>
      <AvatarMenu />
    </header>
  )
}
