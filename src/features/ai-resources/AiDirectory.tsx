import { useEffect, useState } from 'react'
import { LogIn } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, Tabs } from '@/components/Ui'
import { loginPath } from '@/constants/auth'
import { useAuthSession } from '@/features/auth/authContext'
import { listOmniRouteKeys, listOmniRouteModels } from '@/services/omniroute'
import { ModelCatalog } from './ModelCatalog'
import { OmniRouteKeys } from './OmniRouteKeys'
import styles from './OmniRoute.module.css'

type Result<T> = { data: T[] } | { error: string }

function useOmniRouteList<T>(load: (token: string, signal: AbortSignal) => Promise<T[]>, token: string) {
  const [result, setResult] = useState<Result<T>>()
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void load(token, controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ data })
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) {
        setResult({ error: error instanceof Error ? error.message : 'Could not load OmniRoute.' })
      }
    })
    return () => controller.abort()
  }, [load, token, revision])

  const reload = () => {
    setResult(undefined)
    setRevision(current => current + 1)
  }

  return {
    items: result && 'data' in result ? result.data : undefined,
    error: result && 'error' in result ? result.error : undefined,
    reload,
  }
}

function OmniRouteDirectory({ token }: { token: string }) {
  const catalog = useOmniRouteList(listOmniRouteModels, token)
  const keys = useOmniRouteList(listOmniRouteKeys, token)

  return (
    <Tabs label="OmniRoute views" tabs={[
      {
        label: 'API keys',
        content: <OmniRouteKeys token={token} keys={keys.items} error={keys.error} reload={keys.reload} catalog={catalog} />,
      },
      {
        label: 'Models',
        content: catalog.items ? <ModelCatalog models={catalog.items} /> : (
          <Card className={styles.notice}>
            {catalog.error ? (
              <><p role="alert">{catalog.error}</p><Button onClick={catalog.reload}>Retry catalog</Button></>
            ) : <p role="status">Loading OmniRoute models…</p>}
          </Card>
        ),
      },
    ]} />
  )
}

export function AiDirectory() {
  const session = useAuthSession()
  if (session) return <OmniRouteDirectory key={session.user.id} token={session.access_token} />

  return (
    <Card className={styles.notice}>
      {session === undefined ? <p role="status">Checking your session…</p> : (
        <>
          <p>Sign in to manage your OmniRoute API keys.</p>
          <Link className={styles.signIn} to={loginPath}><LogIn size={17} aria-hidden="true" /> Sign in</Link>
        </>
      )}
    </Card>
  )
}
