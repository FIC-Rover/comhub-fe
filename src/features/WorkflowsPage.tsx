import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ErrorNotice } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { api, errorMessage } from '../lib/api'
import type { IntegrationConnection, WorkflowReply } from '../types'

const accountKey = ({ integrationId, connectionId }: IntegrationConnection) => JSON.stringify([integrationId, connectionId])

export function WorkflowsPage() {
  const { data, loading, error, refresh } = useResource(api.integrations.connections)
  const [selected, setSelected] = useState<string[] | null>(null)
  const [message, setMessage] = useState('')
  const [exchanges, setExchanges] = useState<(WorkflowReply & { prompt: string })[]>([])
  const [sending, setSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const log = useRef<HTMLDivElement>(null)

  const available = data?.filter((account) => !account.needsReconnect) ?? []
  const keys = selected ?? (available.length === 1 ? available.map(accountKey) : [])
  const accounts = available.filter((account) => keys.includes(accountKey(account)))

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [exchanges])

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = message.trim()
    if (!prompt || sending || loading || error) return
    setSending(true)
    setChatError('')
    try {
      const reply = await api.workflows.chat(prompt, accounts)
      setExchanges((current) => [...current, { prompt, ...reply }])
      setMessage('')
    } catch (error) {
      setChatError(errorMessage(error))
    } finally {
      setSending(false)
    }
  }

  return <>
    <div className="page-heading"><h1>Workflow</h1></div>
    <section className="panel" style={{ padding: 20, maxWidth: 880 }} aria-label="Chat tạo workflow">
      {loading && <p role="status">Đang tải tài khoản…</p>}
      {error && <ErrorNotice message={error} retry={refresh} />}
      {available.length > 0 && <fieldset disabled={sending}>
        <legend>Tài khoản dùng trong workflow</legend>
        {available.map((account) => {
          const key = accountKey(account)
          const checked = keys.includes(key)
          return <label key={key} style={{ display: 'block', overflowWrap: 'anywhere' }}>
            <input type="checkbox" style={{ width: 'auto', height: 'auto', marginRight: 8 }}
              checked={checked} disabled={!checked && accounts.length >= 10}
              onChange={() => setSelected(checked ? keys.filter((value) => value !== key) : [...keys, key])} />
            {account.integrationId} · {account.connectionId}
          </label>
        })}
      </fieldset>}
      {!loading && !error && !available.length &&
        <a className="button small" href="#integrations">Kết nối tài khoản</a>}
      <div ref={log} role="log" aria-label="Hội thoại Workflow"
        style={{ minHeight: 140, maxHeight: '50vh', overflowY: 'auto', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
        {exchanges.map(({ prompt, answer, workflowId }, index) => <div key={index}>
          <p><strong>Bạn</strong> {prompt}</p>
          <p><strong>Trợ lý</strong> {answer}</p>
          {workflowId && <small>Workflow ID <code>{workflowId}</code></small>}
        </div>)}
      </div>
      <form className="form-fields" onSubmit={(event) => void send(event)}>
        {chatError && <ErrorNotice message={chatError} />}
        <input aria-label="Yêu cầu" placeholder="Mô tả workflow bạn muốn tạo" maxLength={2000}
          value={message} disabled={sending} onChange={(event) => setMessage(event.target.value)} />
        <button className="button primary" disabled={!message.trim() || loading || !!error || sending}>
          {sending ? 'Đang xử lý…' : 'Gửi'}
        </button>
      </form>
    </section>
  </>
}
