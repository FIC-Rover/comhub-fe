import { History } from 'lucide-react'
import { Link } from 'react-router'
import ResourceIcon from '../../components/resources/ResourceIcon'
import EmptyState from '../../components/ui/EmptyState'
import { resourcePath } from '../../constants/paths'
import { resourceAreas, resourceModules, type ResourceSlug } from '../../constants/resources'
import styles from './DashboardWidgets.module.css'

export default function RecentResources({ recent }: { recent: readonly ResourceSlug[] }) {
  return (
    <section className={styles.panel} aria-labelledby="recent-resources-title">
      <h2 id="recent-resources-title">Recently opened</h2>
      {recent.length ? (
        <table className={styles.table} aria-labelledby="recent-resources-title">
          <thead>
            <tr><th scope="col">Category</th><th scope="col">Area</th></tr>
          </thead>
          <tbody>
            {recent.map((slug) => {
              const resource = resourceModules[slug]
              return (
                <tr key={slug}>
                  <td>
                    <Link to={resourcePath(slug)}>
                      <ResourceIcon resource={resource} size="compact" />
                      {resource.label}
                    </Link>
                  </td>
                  <td>{resourceAreas[resource.area]}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ) : (
        <EmptyState icon={History} title="No recent categories" description="Open a resource category and it will show here." />
      )}
    </section>
  )
}
