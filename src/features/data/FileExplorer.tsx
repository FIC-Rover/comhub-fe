import { useRef, useState } from 'react'
import { ChevronRight, FileSpreadsheet, FileText, Folder } from 'lucide-react'
import { EmptyState, SearchInput, SelectFilter, Table } from '@/components/Ui'
import collection from '@/components/Collection.module.css'
import { matchesSearch } from '@/utils/matchesSearch'
import { dataEntries, fileTypes } from './mock'
import type { DataEntry } from './mock'
import styles from './FileExplorer.module.css'

const allTypes = 'All types'
const rootFolder = { id: null, name: 'All files' }

function getBreadcrumbs(folderId: string | null): { id: string | null; name: string }[] {
  const folder = dataEntries.find(entry => entry.id === folderId && entry.type === 'Folder')
  return folder ? [...getBreadcrumbs(folder.parentId), folder] : [rootFolder]
}

function EntryName({ entry, onOpen }: { entry: DataEntry; onOpen: (id: string) => void }) {
  if (entry.type === 'Folder') {
    return <button type="button" className={styles.openFolder} onClick={() => onOpen(entry.id)}>
      <Folder size={17} aria-hidden="true" />{entry.name}
    </button>
  }

  const Icon = entry.type === 'Spreadsheet' ? FileSpreadsheet : FileText
  return <span className={collection.cell}><Icon size={17} aria-hidden="true" />{entry.name}</span>
}

export function FileExplorer() {
  const [folderId, setFolderId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [type, setType] = useState(allTypes)
  const folderPath = useRef<HTMLElement>(null)
  const breadcrumbs = getBreadcrumbs(folderId)
  const visible = dataEntries.filter(entry => entry.parentId === folderId &&
    (type === allTypes || entry.type === type) &&
    matchesSearch(query, entry.name, entry.owner, entry.type),
  )

  function openFolder(id: string | null) {
    setFolderId(id)
    setQuery('')
    setType(allTypes)
    folderPath.current?.focus()
  }

  return (
    <>
      <nav ref={folderPath} tabIndex={-1} className={styles.breadcrumb} aria-label="Folder path">
        <ol>
          {breadcrumbs.map(({ id, name }, index) => (
            <li key={id ?? 'root'}>
              {index > 0 && <ChevronRight size={15} aria-hidden="true" />}
              {id === folderId
                ? <span aria-current="location">{name}</span>
                : <button type="button" onClick={() => openFolder(id)}>{name}</button>}
            </li>
          ))}
        </ol>
      </nav>
      <div className={collection.toolbar}>
        <SearchInput label="Search this folder" value={query} onChange={setQuery} />
        <SelectFilter label="File type" options={[allTypes, ...fileTypes]} value={type} onChange={setType} />
      </div>
      {visible.length ? <Table label="Files and folders" columns={['Name', 'Type', 'Owner', 'Last modified', 'Size']}>
        {visible.map(entry => <tr key={entry.id}>
          <td><EntryName entry={entry} onOpen={openFolder} /></td>
          <td>{entry.type}</td><td>{entry.owner}</td><td>{entry.modified}</td><td>{entry.size ?? '—'}</td>
        </tr>)}
      </Table> : <EmptyState description="No files or folders in this location match your filters." />}
    </>
  )
}
