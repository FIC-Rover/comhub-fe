import type { ReactNode } from 'react'
import { usePageTitle } from '../../hooks/usePageTitle'
import type { ResourceModule } from '../../types/resource'
import PageHeader from '../ui/PageHeader'
import ResourceIcon from './ResourceIcon'
import styles from './ResourceLayout.module.css'

export default function ResourceLayout({ resource, children }: { resource: ResourceModule; children: ReactNode }) {
  const { label, description } = resource
  usePageTitle(label)

  return (
    <>
      <PageHeader title={label} description={description} icon={<ResourceIcon resource={resource} size="large" />} />
      <div className={styles.content}>{children}</div>
    </>
  )
}
