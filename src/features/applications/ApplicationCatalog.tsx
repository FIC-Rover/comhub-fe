import { useState } from 'react'
import { BriefcaseBusiness, ClipboardList, ContactRound, Wallet } from 'lucide-react'
import { Badge, Card, EmptyState, SearchInput, SelectFilter } from '@/components/Ui'
import { matchesSearch } from '@/utils/matchesSearch'
import styles from '@/components/Collection.module.css'
import { applicationCategories, applications } from './mock'

const icons = { People: ContactRound, Operations: ClipboardList, Sales: BriefcaseBusiness, Finance: Wallet }

export function ApplicationCatalog() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const visible = applications.filter(app =>
    (category === 'All categories' || app.category === category) &&
    matchesSearch(query, app.name, app.description, app.category),
  )

  return (
    <>
      <div className={styles.toolbar}>
        <SearchInput label="Search applications" value={query} onChange={setQuery} />
        <SelectFilter label="Application category" options={['All categories', ...applicationCategories]} value={category} onChange={setCategory} />
      </div>
      {visible.length ? <div className={styles.grid}>
        {visible.map(app => {
          const Icon = icons[app.category]
          return (
            <Card key={app.name} className={styles.item}>
              <div className={styles.itemTop}>
                <span className={styles.tile}><Icon size={20} aria-hidden="true" /></span>
                <Badge tone={app.availability === 'Available' ? 'green' : 'neutral'}>{app.availability}</Badge>
              </div>
              <h2>{app.name}</h2>
              <p>{app.description}</p>
              <div className={styles.details}><span>{app.category}</span><span>{app.capabilities} capabilities</span></div>
            </Card>
          )
        })}
      </div> : <EmptyState description="Try another search or application category." />}
    </>
  )
}
