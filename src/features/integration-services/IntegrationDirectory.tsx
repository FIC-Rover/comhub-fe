import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUpRight, ChevronRight, LogIn, Plug, Plus, RefreshCw, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, EmptyState } from '@/components/Ui'
import collection from '@/components/Collection.module.css'
import { loginPath } from '@/constants/auth'
import { useAuthSession } from '@/features/auth/authContext'
import { createNangoConnectLink, listNangoConnections, listNangoIntegrations } from '@/services/nango'
import type { NangoConnection, NangoIntegration } from '@/services/nango'
import styles from './IntegrationDirectory.module.css'

type DirectoryResult = { integrations: NangoIntegration[]; connections: NangoConnection[] } | { error: string }
type ConnectState = { integrationId: string } & (
  | { status: 'opening' | 'opened' }
  | { status: 'fallback'; url: string }
  | { status: 'error'; message: string }
)

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function IntegrationCard({ integration, accounts, state, opening, onConnect, onOpen }: {
  integration: NangoIntegration
  accounts: NangoConnection[]
  state?: ConnectState
  opening: boolean
  onConnect: () => void
  onOpen: () => void
}) {
  const accountsDialog = useRef<HTMLDialogElement>(null)
  const accountsId = useId()
  const name = integration.name?.trim() || integration.provider || integration.id
  const hasAccounts = accounts.length > 0
  const accountCount = `${accounts.length} ${accounts.length === 1 ? 'account' : 'accounts'}`
  const missingFields = integration.missingFields ?? []
  const needsSetup = missingFields.length > 0
  const action = needsSetup ? 'Setup required' : hasAccounts ? 'Add another account' : 'Connect account'

  return (
    <Card className={styles.integration}>
      <header className={styles.service}>
        <span className={collection.tile}><Plug size={20} aria-hidden="true" /></span>
        <div>
          <h3>{name}</h3>
          {name.toLowerCase() !== integration.id.toLowerCase() && <p>{integration.id}</p>}
        </div>
      </header>
      {needsSetup && <p>Configure {missingFields.map(field => field.replaceAll('_', ' ')).join(', ')} in Nango.</p>}
      {state?.status === 'error' && <p className={styles.error} role="alert">{state.message}</p>}
      {state?.status === 'opened' && <p role="status">Finish authorizing in Nango, then return here.</p>}
      {state?.status === 'fallback' && (
        <a className={styles.link} href={state.url} target="_blank" rel="noreferrer" onClick={onOpen}>
          Open Nango Connect <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
      <div className={styles.actions}>
        <Button className={styles.accountCount} disabled={!hasAccounts} aria-haspopup={hasAccounts ? 'dialog' : undefined}
          aria-controls={hasAccounts ? accountsId : undefined} aria-label={`${accountCount} · ${name}`}
          onClick={() => accountsDialog.current?.showModal()}>
          {accountCount} <ChevronRight size={15} aria-hidden="true" />
        </Button>
        <Button className={styles.connectButton} disabled={opening || needsSetup} aria-label={`${action} · ${name}`} onClick={onConnect}>
          {!needsSetup && <Plus size={16} aria-hidden="true" />}
          {state?.status === 'opening' ? 'Opening Nango…' : action}
        </Button>
      </div>
      {hasAccounts && (
        <dialog ref={accountsDialog} id={accountsId} className={styles.accountDialog} aria-labelledby={`${accountsId}-title`}>
          <header className={styles.dialogHeader}>
            <h2 id={`${accountsId}-title`}>{name} accounts</h2>
            <Button aria-label="Close accounts" onClick={() => accountsDialog.current?.close()}>
              <X size={18} aria-hidden="true" />
            </Button>
          </header>
          <ul className={styles.accounts}>
            {accounts.map(account => (
              <li key={account.connectionId}>
                <code>{account.connectionId}</code>
                {account.createdAt && <time dateTime={account.createdAt}>Added {dateFormat.format(new Date(account.createdAt))}</time>}
              </li>
            ))}
          </ul>
        </dialog>
      )}
    </Card>
  )
}

function NangoDirectory({ token }: { token: string }) {
  const [result, setResult] = useState<DirectoryResult>()
  const [revision, setRevision] = useState(0)
  const [connectState, setConnectState] = useState<ConnectState>()
  const connectRequest = useRef<AbortController>(null)

  useEffect(() => {
    let pending: AbortController
    function load() {
      pending?.abort()
      const controller = new AbortController()
      pending = controller
      void Promise.all([
        listNangoIntegrations(token, controller.signal),
        listNangoConnections(token, controller.signal),
      ]).then(([integrations, connections]) => {
        if (!controller.signal.aborted) setResult({ integrations, connections })
      }).catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ error: error instanceof Error ? error.message : 'Could not load your integrations.' })
        }
      })
    }
    function refreshOnFocus() {
      setConnectState(current => current?.status === 'opened' ? undefined : current)
      load()
    }
    load()
    window.addEventListener('focus', refreshOnFocus)
    return () => {
      pending.abort()
      window.removeEventListener('focus', refreshOnFocus)
    }
  }, [token, revision])

  useEffect(() => () => connectRequest.current?.abort(), [])

  async function connect(integrationId: string) {
    if (connectRequest.current) return
    const controller = new AbortController()
    connectRequest.current = controller
    setConnectState({ integrationId, status: 'opening' })

    let tab: Window | null = null
    try {
      tab = window.open('about:blank', '_blank')
      if (tab) tab.opener = null
      const url = await createNangoConnectLink(token, integrationId, controller.signal)
      controller.signal.throwIfAborted()
      if (!tab || tab.closed) {
        setConnectState({ integrationId, status: 'fallback', url })
      } else {
        tab.location.replace(url)
        setConnectState({ integrationId, status: 'opened' })
      }
    } catch (error) {
      tab?.close()
      if (!controller.signal.aborted) {
        const message = error instanceof Error ? error.message : 'Could not open Nango Connect.'
        setConnectState({ integrationId, status: 'error', message })
      }
    } finally {
      connectRequest.current = null
    }
  }

  return (
    <section aria-labelledby="nango-integrations">
      <header className={styles.directoryHeader}>
        <h2 id="nango-integrations">Available integrations</h2>
        <Button disabled={!result} onClick={() => { setResult(undefined); setRevision(value => value + 1) }}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </Button>
      </header>
      {!result ? <p role="status">Loading integrations…</p> : 'error' in result ? (
        <p role="alert">{result.error}</p>
      ) : result.integrations.length ? (
        <div className={styles.grid}>
          {result.integrations.map(integration => (
            <IntegrationCard key={integration.id} integration={integration}
              accounts={result.connections.filter(connection => connection.integrationId === integration.id)}
              state={connectState?.integrationId === integration.id ? connectState : undefined}
              opening={connectState?.status === 'opening'} onConnect={() => void connect(integration.id)}
              onOpen={() => setConnectState({ integrationId: integration.id, status: 'opened' })} />
          ))}
        </div>
      ) : <EmptyState description="Integrations configured in Nango will appear here." />}
    </section>
  )
}

export function IntegrationDirectory() {
  const session = useAuthSession()
  if (session) return <NangoDirectory key={session.user.id} token={session.access_token} />

  return (
    <Card className={styles.controls}>
      {session === undefined ? <p role="status">Checking your session…</p> : (
        <>
          <p>Sign in to connect external accounts.</p>
          <Link className={styles.link} to={loginPath}><LogIn size={16} aria-hidden="true" /> Sign in</Link>
        </>
      )}
    </Card>
  )
}
