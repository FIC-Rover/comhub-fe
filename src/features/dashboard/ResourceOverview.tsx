import type { CSSProperties } from 'react'
import { resourceAreas, resourceModules, resourceSlugs } from '../../constants/resources'
import type { ResourceArea } from '../../types/resource'
import styles from './DashboardWidgets.module.css'

const categoryCount = resourceSlugs.length
const areaCounts: Record<ResourceArea, number> = { company: 0, 'data-ai': 0, platform: 0 }

for (const slug of resourceSlugs) {
  areaCounts[resourceModules[slug].area] += 1
}

const chartStops = {
  '--company-end': `${(areaCounts.company / categoryCount) * 100}%`,
  '--data-ai-end': `${((areaCounts.company + areaCounts['data-ai']) / categoryCount) * 100}%`,
} as CSSProperties

export default function ResourceOverview() {
  return (
    <section className={styles.panel} aria-labelledby="resource-overview-title">
      <h2 id="resource-overview-title">Resource overview</h2>
      <div className={styles.overview}>
        <div className={styles.chart}>
          <span className={styles.ring} style={chartStops} aria-hidden="true" />
          <span className={styles.chartLabel}>
            <strong>{categoryCount}</strong>
            categories
          </span>
        </div>
        <dl className={styles.breakdown}>
          {(Object.keys(resourceAreas) as ResourceArea[]).map((area) => (
            <div key={area}>
              <dt><span className={styles.swatch} data-area={area} />{resourceAreas[area]}</dt>
              <dd>{areaCounts[area]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
