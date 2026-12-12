import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { DeleteDialog, EmptyState, ErrorNotice, Loading, Modal, Pagination, SearchField } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { api, errorMessage } from '../lib/api'
import { matches, PAGE_SIZE } from '../lib/list'
import type { IntegrationConnection, IntegrationSession } from '../types'

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

export function IntegrationsPage({ onChange }: { onChange: (message: string) => void }) {
  const { data: connections, loading, error, refresh } = useResource(api.integrations.connections)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [session, setSession] = useState<IntegrationSession | null>(null)
  const [deleting, setDeleting] = useState<IntegrationConnection | null>(null)
  useEffect(() => {
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [refresh])
  const filtered = (connections || []).filter((connection) =>
    matches(query, connection.provider, connection.integrationId, connection.connectionId),
  )
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1))

  async function connect(connection?: IntegrationConnection) {
    if (busy) return
    setBusy(true)
    setActionError('')
    try {
      const session = await (connection ? api.integrations.reconnect(connection) : api.integrations.connect())
      setSession(session)
    } catch (error) {
      setActionError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return <>
    <div className="page-heading">
      <div>
        <h1>Integration{connections && <span className="count-badge">{connections.length}</span>}</h1>
        <p>Kết nối và quản lý tài khoản dịch vụ bên ngoài của bạn.</p>
      </div>
      <button className="button primary" disabled={busy} onClick={() => void connect()}>
        <Icon name="plus" size={18} />{busy ? 'Đang chuẩn bị…' : 'Kết nối dịch vụ'}
      </button>
    </div>
    {actionError && <ErrorNotice message={actionError} />}
    <section className="panel">
      <div className="toolbar">
        <SearchField value={query} onChange={(value) => { setQuery(value); setPage(0) }} placeholder="Tìm dịch vụ hoặc kết nối…" />
        <button className="button" disabled={loading} onClick={refresh}><Icon name="refresh" size={16} />Làm mới</button>
      </div>
      {error ? <ErrorNotice message={error} retry={refresh} /> : loading ? <Loading /> : <>
        {filtered.length ? <div className="table-scroll">
          <table>
            <thead><tr><th>Dịch vụ</th><th>Kết nối</th><th>Ngày kết nối</th><th>Trạng thái</th><th className="align-right">Thao tác</th></tr></thead>
            <tbody>{filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map((connection) => <tr
              key={JSON.stringify([connection.integrationId, connection.connectionId])}
            >
              <td><div className="member-info"><strong>{connection.provider}</strong><small>{connection.integrationId}</small></div></td>
              <td>{connection.connectionId}</td>
              <td>{connection.createdAt ? dateFormat.format(new Date(connection.createdAt)) : '—'}</td>
              <td><span className="tag">{connection.needsReconnect ? 'Cần cấp quyền lại' : 'Đã kết nối'}</span></td>
              <td><div className="row-actions">
                <button className="button" disabled={busy} onClick={() => void connect(connection)}>Cấp quyền lại</button>
                <button className="icon-button danger-text" disabled={busy}
                  title="Ngắt kết nối" aria-label={`Ngắt kết nối ${connection.connectionId}`}
                  onClick={() => setDeleting(connection)}
                ><Icon name="trash" size={17} /></button>
              </div></td>
            </tr>)}</tbody>
          </table>
        </div> : <EmptyState icon="link"
          title={query ? 'Không tìm thấy kết nối' : 'Chưa có kết nối'}
          description={query ? 'Thử tìm bằng tên dịch vụ hoặc mã kết nối.' : 'Chọn Kết nối dịch vụ để thêm tài khoản của bạn.'}
        />}
        <Pagination page={currentPage} total={filtered.length} onChange={setPage} />
      </>}
    </section>
    {session && <ConnectDialog session={session}
      onClose={() => { setSession(null); refresh() }}
      onConnected={() => {
        setSession(null)
        refresh()
        onChange('Đã kết nối dịch vụ.')
      }}
    />}
    {deleting && <DeleteDialog name={`kết nối ${deleting.connectionId}`}
      description="Kết nối với dịch vụ sẽ bị xóa. Bạn có thể cấp quyền để kết nối lại sau."
      onClose={() => setDeleting(null)}
      onDelete={async () => {
        await api.integrations.disconnect(deleting)
        setDeleting(null)
        refresh()
        onChange('Đã ngắt kết nối dịch vụ.')
      }}
    />}
  </>
}

function ConnectDialog({ session, onClose, onConnected }: {
  session: IntegrationSession
  onClose: () => void
  onConnected: () => void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const origin = new URL(session.connectUrl).origin
    function onMessage(event: MessageEvent) {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow) return
      if (event.data?.type === 'ready') {
        frame.current?.contentWindow?.postMessage({ type: 'session_token', sessionToken: session.sessionToken }, origin)
      }
      if (event.data?.type === 'connect') onConnected()
      if (event.data?.type === 'close') onClose()
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [session, onClose, onConnected])

  return <Modal title="Kết nối dịch vụ" onClose={onClose} wide>
    <iframe ref={frame} title="Cấp quyền kết nối dịch vụ" src={session.connectUrl}
      allow="clipboard-write" style={{ width: '100%', height: '70vh', border: 0 }}
    />
  </Modal>
}
