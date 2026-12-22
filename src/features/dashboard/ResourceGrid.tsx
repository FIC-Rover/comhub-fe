import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import ResourceIcon from '../../components/resources/ResourceIcon'
import { resourcePath } from '../../constants/paths'
import { resourceModules, resourceSlugs } from '../../constants/resources'
import styles from './ResourceGrid.module.css'

export default function ResourceGrid() {
  return (
    <section aria-labelledby="resource-grid-title" className={styles.section}>
      <h2 id="resource-grid-title">Resources</h2>
      <ul className={styles.grid}>
        {resourceSlugs.map((slug) => {
          const resource = resourceModules[slug]
          return (
            <li key={slug}>
              <Link className={styles.card} to={resourcePath(slug)} data-resource={slug}>
                <span className={styles.cardTop}>
                  <ResourceIcon resource={resource} />
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
                <strong>{resource.label}</strong>
                <span className={styles.description}>{resource.description}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
