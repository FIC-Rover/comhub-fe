import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import PageHeader from '../../components/ui/PageHeader'
import controls from '../../components/ui/controls.module.css'
import { paths } from '../../constants/paths'
import { usePageTitle } from '../../hooks/usePageTitle'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <section className={styles.page}>
      <PageHeader title="Page not found" description="Check the address or return to your dashboard." />
      <Link to={paths.dashboard} className={controls.primaryButton}>
        Back to dashboard
        <ArrowRight size={19} aria-hidden="true" />
      </Link>
    </section>
  )
}
