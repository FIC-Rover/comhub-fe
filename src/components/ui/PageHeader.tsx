import type { ReactNode } from 'react'
import styles from './PageHeader.module.css'

interface PageHeaderProps {
  title: string
  description?: string
  icon?: ReactNode
}

export default function PageHeader({ title, description, icon }: PageHeaderProps) {
  return (
    <div className={styles.header}>
      {icon}
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </div>
  )
}
