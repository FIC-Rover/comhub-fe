import { useState } from 'react'
import { Cable, MonitorCog, Server } from 'lucide-react'
import { Badge, Card, EmptyState, SearchInput, SelectFilter, Table } from '@/components/Ui'
import styles from '@/components/Collection.module.css'
import { matchesSearch } from '@/utils/matchesSearch'
import { assetCategories, assets } from './mock'

const icons = { Devices: Server, 'Virtual Machines': MonitorCog, Networks: Cable }
const allAssets = 'All Assets'
const statusTone = { Active: 'green', Maintenance: 'warm', Reserved: 'neutral' } as const

export function InfrastructureInventory() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(allAssets)
  const visible = assets.filter(asset => (category === allAssets || asset.category === category) &&
    matchesSearch(query, asset.name, asset.type, asset.location, asset.role, asset.status),
  )

  return (
    <div className={styles.stack}>
      <div className={styles.grid}>
        {assetCategories.map(categoryName => {
          const Icon = icons[categoryName]
          const count = assets.filter(asset => asset.category === categoryName).length
          return (
            <Card key={categoryName} className={styles.item}>
              <span className={styles.tile}><Icon size={20} aria-hidden="true" /></span>
              <h2>{categoryName}</h2><p>{count} in inventory</p>
            </Card>
          )
        })}
      </div>
      <section aria-label="Asset inventory">
        <div className={styles.toolbar}>
          <SearchInput label="Search assets" value={query} onChange={setQuery} />
          <SelectFilter label="Asset category" options={[allAssets, ...assetCategories]} value={category} onChange={setCategory} />
        </div>
        {visible.length ? <Table label="Asset inventory" columns={['Asset', 'Type', 'Location', 'Role or environment', 'Status']}>
          {visible.map(asset => <tr key={asset.name}>
            <td><strong>{asset.name}</strong></td><td>{asset.type}</td><td>{asset.location}</td><td>{asset.role}</td>
            <td><Badge tone={statusTone[asset.status]}>{asset.status}</Badge></td>
          </tr>)}
        </Table> : <EmptyState description="Try another asset name or inventory category." />}
      </section>
    </div>
  )
}
