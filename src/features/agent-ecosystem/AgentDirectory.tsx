import { LogIn } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, Tabs } from '@/components/Ui'
import { loginPath } from '@/constants/auth'
import { useAuthSession } from '@/features/auth/authContext'
import type { RegistryKind } from '@/services/agentregistry'
import { RegistryCollection } from './RegistryCollection'
import styles from './Registry.module.css'

const resources: { kind: RegistryKind; label: string; singular: string }[] = [
  { kind: 'agents', label: 'Agents', singular: 'agent' },
  { kind: 'mcpservers', label: 'MCP Servers', singular: 'MCP server' },
  { kind: 'skills', label: 'Skills', singular: 'skill' },
  { kind: 'prompts', label: 'Prompts', singular: 'prompt' },
]

export function AgentDirectory() {
  const session = useAuthSession()
  if (session) {
    return <Tabs key={session.user.id} label="Registry resource types" tabs={resources.map(({ kind, label, singular }) => ({
      label,
      content: <RegistryCollection kind={kind} label={label} singular={singular} token={session.access_token} />,
    }))} />
  }

  return (
    <Card className={styles.notice}>
      {session === undefined ? <p role="status">Checking your session…</p> : (
        <>
          <p>Sign in to open your personal registry.</p>
          <Link className={styles.signIn} to={loginPath}><LogIn size={17} aria-hidden="true" /> Sign in</Link>
        </>
      )}
    </Card>
  )
}
