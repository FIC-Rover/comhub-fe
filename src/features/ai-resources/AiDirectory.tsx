import { useState } from 'react'
import { Cpu, Layers3, Sparkles } from 'lucide-react'
import { Badge, Card, EmptyState, SearchInput, SelectFilter, Table, Tabs } from '@/components/Ui'
import styles from '@/components/Collection.module.css'
import { matchesSearch } from '@/utils/matchesSearch'
import { models, modelTypes, providers } from './mock'

const providerIcons = { northstar: Sparkles, cedar: Layers3, harbor: Cpu }
const allTypes = 'All types'
const allProviders = 'All providers'
const allStatuses = 'All statuses'

function Models() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState(allTypes)
  const [provider, setProvider] = useState(allProviders)
  const visible = models.map(model => ({
    ...model,
    providerName: providers.find(item => item.id === model.providerId)?.name ?? 'Unknown provider',
  })).filter(model =>
    (type === allTypes || model.type === type) &&
    (provider === allProviders || model.providerName === provider) &&
    matchesSearch(query, model.name, model.providerName, ...model.capabilities),
  )

  return (
    <>
      <div className={styles.toolbar}>
        <SearchInput label="Search models" value={query} onChange={setQuery} />
        <SelectFilter label="Model type" options={[allTypes, ...modelTypes]} value={type} onChange={setType} />
        <SelectFilter label="Model provider" options={[allProviders, ...providers.map(item => item.name)]} value={provider} onChange={setProvider} />
      </div>
      {visible.length ? <Table label="AI models" columns={['Model', 'Provider', 'Type', 'Capabilities', 'Availability']}>
        {visible.map(model => <tr key={model.name}>
          <td><strong>{model.name}</strong></td><td>{model.providerName}</td><td>{model.type}</td>
          <td><div className={styles.chips}>{model.capabilities.map(capability => <Badge key={capability}>{capability}</Badge>)}</div></td>
          <td><Badge tone={model.availability === 'Available' ? 'green' : 'neutral'}>{model.availability}</Badge></td>
        </tr>)}
      </Table> : <EmptyState description="Try another model search or adjust your filters." />}
    </>
  )
}

function Providers() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(allStatuses)
  const visible = providers.filter(provider => matchesSearch(query, provider.name) && (status === allStatuses || provider.connection === status))

  return (
    <>
      <div className={styles.toolbar}>
        <SearchInput label="Search providers" value={query} onChange={setQuery} />
        <SelectFilter label="Provider connection status" options={[allStatuses, 'Configured', 'Not configured']} value={status} onChange={setStatus} />
      </div>
      {visible.length ? <div className={styles.grid}>
        {visible.map(provider => {
          const Icon = providerIcons[provider.id]
          const available = models.filter(model => model.providerId === provider.id && model.availability === 'Available').length
          return (
            <Card key={provider.id} className={styles.item}>
              <div className={styles.itemTop}>
                <span className={styles.tile}><Icon size={20} aria-hidden="true" /></span>
                <Badge tone={provider.connection === 'Configured' ? 'green' : 'neutral'}>{provider.connection}</Badge>
              </div>
              <h2>{provider.name}</h2>
              <p>{available} available {available === 1 ? 'model' : 'models'}</p>
            </Card>
          )
        })}
      </div> : <EmptyState description="Try another provider name or connection status." />}
    </>
  )
}

export function AiDirectory() {
  return <Tabs label="AI resource views" tabs={[
    { label: 'Models', content: <Models /> },
    { label: 'Providers', content: <Providers /> },
  ]} />
}
