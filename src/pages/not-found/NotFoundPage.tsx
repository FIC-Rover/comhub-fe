import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { navigation } from '@/constants/navigation'
import { PageHeader } from '@/components/Ui'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  useEffect(() => { document.title = 'Page not found | ComHub' }, [])

  return (
    <main className={styles.main}>
      <PageHeader title="Page not found" description="The page you’re looking for may have moved or the address may be incorrect." />
      <Link to={navigation.dashboard.path}>Back to dashboard</Link>
    </main>
  )
}
