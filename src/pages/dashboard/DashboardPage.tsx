import { useOutletContext } from 'react-router'
import PageHeader from '../../components/ui/PageHeader'
import type { ResourceSlug } from '../../constants/resources'
import RecentResources from '../../features/dashboard/RecentResources'
import ResourceOverview from '../../features/dashboard/ResourceOverview'
import ResourceGrid from '../../features/dashboard/ResourceGrid'
import { usePageTitle } from '../../hooks/usePageTitle'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  usePageTitle('Dashboard')
  const recent = useOutletContext<readonly ResourceSlug[]>()

  return (
    <div className={styles.dashboard}>
      <PageHeader title="Dashboard" description="Explore your company’s resources in one place." />
      <div className={styles.bento}>
        <ResourceOverview />
        <RecentResources recent={recent} />
      </div>
      <ResourceGrid />
    </div>
  )
}
