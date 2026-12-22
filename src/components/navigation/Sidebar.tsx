import { LayoutDashboard } from 'lucide-react'
import { NavLink } from 'react-router'
import { paths, resourcePath } from '../../constants/paths'
import { resourceModules, resourceSlugs } from '../../constants/resources'
import styles from './Sidebar.module.css'

export default function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  return (
    <nav
      id="main-navigation"
      className={open ? `${styles.sidebar} ${styles.open}` : styles.sidebar}
      aria-label="Main navigation"
    >
      <NavLink to={paths.dashboard} onClick={onNavigate}>
        <LayoutDashboard size={19} aria-hidden="true" />
        Dashboard
      </NavLink>
      <h2>Resources</h2>
      <ul>
        {resourceSlugs.map((slug) => {
          const { icon: Icon, label } = resourceModules[slug]
          return (
            <li key={slug}>
              <NavLink to={resourcePath(slug)} data-resource={slug} onClick={onNavigate}>
                <Icon size={18} aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
