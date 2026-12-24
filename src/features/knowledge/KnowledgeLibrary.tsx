import { useState } from 'react'
import { BookOpen, FileText } from 'lucide-react'
import { Badge, Card, EmptyState, SearchInput, SelectFilter } from '@/components/Ui'
import { matchesSearch } from '@/utils/matchesSearch'
import styles from '@/components/Collection.module.css'
import { knowledgeBases, knowledgeCategories } from './mock'

const statuses = ['All statuses', 'Ready', 'Processing', 'Needs review']

export function KnowledgeLibrary() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [status, setStatus] = useState(statuses[0])
  const visible = knowledgeBases.filter(base =>
    (category === 'All categories' || base.category === category) &&
    (status === statuses[0] || base.processing === status) &&
    matchesSearch(query, base.name, base.description, base.category),
  )

  return (
    <>
      <div className={styles.toolbar}>
        <SearchInput label="Search knowledge bases" value={query} onChange={setQuery} />
        <SelectFilter label="Knowledge category" options={['All categories', ...knowledgeCategories]} value={category} onChange={setCategory} />
        <SelectFilter label="Processing status" options={statuses} value={status} onChange={setStatus} />
      </div>
      {visible.length ? <div className={styles.grid}>
        {visible.map(base => (
          <Card key={base.name} className={styles.item}>
            <div className={styles.itemTop}>
              <span className={styles.tile}><BookOpen size={20} aria-hidden="true" /></span>
              <Badge tone={base.processing === 'Ready' ? 'green' : 'warm'}>{base.processing}</Badge>
            </div>
            <p>{base.category}</p>
            <h2>{base.name}</h2>
            <p>{base.description}</p>
            <div className={styles.details}>
              <span className={styles.cell}><FileText size={15} aria-hidden="true" />{base.documentCount} documents</span>
              <span>Updated {base.updated}</span>
            </div>
          </Card>
        ))}
      </div> : <EmptyState description="Try adjusting the search or filters." />}
    </>
  )
}
