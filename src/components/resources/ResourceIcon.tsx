import type { ResourceModule } from '../../types/resource'
import styles from './ResourceIcon.module.css'

interface ResourceIconProps {
  resource: ResourceModule
  size?: 'compact' | 'default' | 'large'
}

const sizes = { compact: 14, default: 20, large: 24 }

export default function ResourceIcon({ resource, size = 'default' }: ResourceIconProps) {
  const { slug, icon: Icon } = resource
  return (
    <span className={styles.icon} data-size={size} data-resource={slug}>
      <Icon size={sizes[size]} aria-hidden="true" />
    </span>
  )
}
