import { useEffect, useState } from 'react'
import { ChevronRight, Folder } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, EmptyState, SearchInput, SelectFilter, Table } from '@/components/Ui'
import collection from '@/components/Collection.module.css'
import { loginPath } from '@/constants/auth'
import { useAuthSession } from '@/features/auth/authContext'
import { GoogleSignIn } from '@/features/auth/GoogleSignIn'
import { DriveConsentRequired, driveFolderType, listDriveFiles } from '@/services/drive'
import type { DriveFile, DrivePage } from '@/services/drive'
import { DriveDialog } from './DriveDialog'
import type { DriveAction } from './DriveDialog'
import styles from './FileExplorer.module.css'

const root = { id: 'root', name: 'My Drive', canAdd: true }
const types = {
  'All types': '', Folders: driveFolderType, Documents: 'application/vnd.google-apps.document',
  Spreadsheets: 'application/vnd.google-apps.spreadsheet', Presentations: 'application/vnd.google-apps.presentation', PDFs: 'application/pdf',
}
const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const size = new Intl.NumberFormat(undefined, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 })

function DriveFiles({ token, user }: { token: string; user: { id: string; email?: string } }) {
  const [path, setPath] = useState([root])
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [type, setType] = useState<keyof typeof types>('All types')
  const [cursors, setCursors] = useState([''])
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState<DrivePage | Error>()
  const [notice, setNotice] = useState<string>()
  const [action, setAction] = useState<DriveAction>()
  const folder = path[path.length - 1]
  const cursor = cursors[cursors.length - 1]

  useEffect(() => {
    const controller = new AbortController()
    void listDriveFiles(token, folder.id, search, types[type], cursor, controller.signal).then(page => {
      if (!controller.signal.aborted) setResult(page)
    }).catch((failure: Error) => {
      if (!controller.signal.aborted) setResult(failure)
    })
    return () => controller.abort()
  }, [cursor, folder.id, revision, search, token, type])

  function reload(resetPage = false) {
    setResult(undefined)
    if (resetPage) setCursors([''])
    setRevision(current => current + 1)
  }

  function navigate(next: typeof path) {
    setPath(next)
    setQuery('')
    setSearch('')
    reload(true)
  }

  if (result instanceof DriveConsentRequired) {
    return <Card><p>Authorize access to the Google Drive for your signed-in account.</p><GoogleSignIn driveUser={user} /></Card>
  }

  return (
    <>
      <nav className={styles.breadcrumb} aria-label="Folder path">
        <ol>{path.map((item, index) => (
          <li key={item.id}>
            {index > 0 && <ChevronRight size={16} aria-hidden="true" />}
            {item.id === folder.id ? <span aria-current="location">{item.name}</span>
              : <button type="button" onClick={() => navigate(path.slice(0, index + 1))}>{item.name}</button>}
          </li>
        ))}</ol>
      </nav>
      <div className={collection.toolbar}>
        <form className={styles.search} onSubmit={event => { event.preventDefault(); setSearch(query); reload(true) }}>
          <SearchInput label="Search this folder" value={query} onChange={setQuery} />
          <Button type="submit">Search</Button>
        </form>
        <SelectFilter label="File type" options={Object.keys(types)} value={type}
          onChange={value => { setType(value as keyof typeof types); reload(true) }} />
        <Button onClick={() => reload(true)}>Refresh</Button>
        {folder.canAdd && <>
          <Button onClick={() => setAction({ type: 'upload' })}>Upload file</Button>
          <Button onClick={() => setAction({ type: 'folder' })}>New folder</Button>
        </>}
      </div>
      {notice && <p role="status">{notice}</p>}
      {result instanceof Error ? <Card><p role="alert">{result.message}</p><Button onClick={() => reload(true)}>Retry</Button></Card>
        : !result ? <p role="status">Loading files…</p> : (
          <>
            {result.files?.length ? (
              <Table label="Google Drive files and folders" columns={['Name', 'Owner', 'Last modified', 'Size', 'Actions']}>
                {result.files.map(file => {
                  const isFolder = file.mimeType === driveFolderType
                  const open = () => navigate([...path, { id: file.id, name: file.name, canAdd: Boolean(file.capabilities?.canAddChildren) }])
                  return <tr key={file.id}>
                    <td><button type="button" className={styles.openFolder} onClick={isFolder ? open : () => setAction({ type: 'preview', file })}>
                      {isFolder && <Folder size={17} aria-hidden="true" />}{file.name}
                    </button></td>
                    <td>{file.owners?.[0]?.displayName ?? '—'}</td>
                    <td>{file.modifiedTime ? date.format(new Date(file.modifiedTime)) : '—'}</td>
                    <td>{file.size === undefined ? '—' : size.format(Number(file.size) / 1024)}</td>
                    <td><div className={styles.rowActions}>
                      {file.webViewLink && <a href={file.webViewLink} target="_blank" rel="noreferrer" aria-label={`Open ${file.name} in Google Drive`}>Open in Drive</a>}
                      {canEdit(file) && <Button onClick={() => setAction({ type: 'edit', file })} aria-label={`Edit ${file.name}`}>Edit</Button>}
                      {file.capabilities?.canTrash && <Button onClick={() => setAction({ type: 'trash', file })} aria-label={`Move ${file.name} to trash`}>Trash</Button>}
                    </div></td>
                  </tr>
                })}
              </Table>
            ) : <EmptyState description="No files match in this folder." />}
            {(cursors.length > 1 || result.nextPageToken) && <nav className={styles.actions} aria-label="Google Drive pagination">
              <Button disabled={cursors.length === 1} onClick={() => { setCursors(cursors.slice(0, -1)); setResult(undefined) }}>Previous</Button>
              <Button disabled={!result.nextPageToken} onClick={() => { setCursors([...cursors, result.nextPageToken ?? '']); setResult(undefined) }}>Next</Button>
            </nav>}
          </>
        )}
      {action && <DriveDialog action={action} token={token} folderId={folder.id} onClose={() => setAction(undefined)}
        onComplete={message => { setNotice(message); reload(true) }} />}
    </>
  )
}

function canEdit(file: DriveFile) {
  return file.capabilities?.canRename || (file.capabilities?.canModifyContent && !file.mimeType.startsWith('application/vnd.google-apps.'))
}

export function FileExplorer() {
  const session = useAuthSession()
  if (session) return <DriveFiles key={session.user.id} token={session.access_token} user={session.user} />
  return <Card>{session === undefined ? <p role="status">Checking your session…</p> : <Link to={loginPath}>Sign in to access Google Drive</Link>}</Card>
}
