import { useState } from 'react'
import { Bot, LifeBuoy, ListChecks, Telescope } from 'lucide-react'
import { Badge, Card, EmptyState, SearchInput, SelectFilter } from '@/components/Ui'
import { matchesSearch } from '@/utils/matchesSearch'
import styles from '@/components/Collection.module.css'
import { agentCategories, agents } from './mock'

const icons = { Productivity: Bot, Research: Telescope, Support: LifeBuoy, Operations: ListChecks }

export function AgentDirectory() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const visible = agents.filter(agent =>
    (category === 'All categories' || agent.category === category) &&
    matchesSearch(query, agent.name, agent.description, agent.category, ...agent.capabilities),
  )

  return (
    <>
      <div className={styles.toolbar}>
        <SearchInput label="Search agents" value={query} onChange={setQuery} />
        <SelectFilter label="Agent category" options={['All categories', ...agentCategories]} value={category} onChange={setCategory} />
      </div>
      {visible.length ? <div className={styles.grid}>
        {visible.map(agent => {
          const Icon = icons[agent.category]
          return (
            <Card key={agent.name} className={styles.item}>
              <div className={styles.itemTop}>
                <span className={styles.tile}><Icon size={20} aria-hidden="true" /></span>
                <Badge tone={agent.registryAvailability === 'Listed' ? 'green' : 'warm'}>{agent.registryAvailability} in registry</Badge>
              </div>
              <h2>{agent.name}</h2>
              <p>{agent.description}</p>
              <div className={styles.chips}>{agent.capabilities.map(capability => <Badge key={capability}>{capability}</Badge>)}</div>
              <div className={styles.details}><span>{agent.category}</span><span>Version {agent.version}</span></div>
            </Card>
          )
        })}
      </div> : <EmptyState description="Try another search or agent category." />}
    </>
  )
}
