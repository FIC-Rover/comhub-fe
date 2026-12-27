import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Badge, Button, EmptyState, SearchInput, SelectFilter, Table } from '@/components/Ui'
import type { OmniRouteModel } from '@/services/omniroute'
import { matchesSearch } from '@/utils/matchesSearch'
import styles from './OmniRoute.module.css'

const allProviders = 'All providers'
const pageSize = 25

export function ModelCatalog({ models }: { models: OmniRouteModel[] }) {
  const [query, setQuery] = useState('')
  const [provider, setProvider] = useState(allProviders)
  const [page, setPage] = useState(0)
  if (!models.length) return <EmptyState description="OmniRoute has no models available from active provider connections." />

  const providers = [...new Set(models.map(model => model.provider))].sort()
  const selectedProvider = providers.includes(provider) ? provider : allProviders
  const matches = models.filter(model =>
    (selectedProvider === allProviders || selectedProvider === model.provider) && matchesSearch(query, model.id, model.provider),
  ).toSorted((a, b) => a.id.localeCompare(b.id))
  const lastPage = Math.max(0, Math.ceil(matches.length / pageSize) - 1)
  const currentPage = Math.min(page, lastPage)
  const start = currentPage * pageSize

  return (
    <>
      <div className={styles.toolbar}>
        <SearchInput label="Search models" value={query} onChange={value => { setQuery(value); setPage(0) }} />
        <SelectFilter label="Provider" options={[allProviders, ...providers]} value={selectedProvider}
          onChange={value => { setProvider(value); setPage(0) }} />
      </div>
      {matches.length ? (
        <>
          <Table label="Models from connected OmniRoute providers" columns={['Model ID', 'Provider']}>
            {matches.slice(start, start + pageSize).map(model => (
              <tr key={model.id}><td><code>{model.id}</code></td><td><Badge>{model.provider}</Badge></td></tr>
            ))}
          </Table>
          <div className={styles.pagination}>
            <p aria-live="polite">{start + 1}–{Math.min(start + pageSize, matches.length)} of {matches.length} models</p>
            <div>
              <Button aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>
                <ChevronLeft size={17} aria-hidden="true" />
              </Button>
              <Button aria-label="Next page" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>
                <ChevronRight size={17} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </>
      ) : <EmptyState description="Try a different model ID or provider." />}
    </>
  )
}
