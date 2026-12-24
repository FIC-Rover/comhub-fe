import { BookText, Mail, MessagesSquare } from 'lucide-react'
import { Badge, Card, Table, Tabs } from '@/components/Ui'
import styles from '@/components/Collection.module.css'
import { connections, externalServices } from './mock'

const icons = { gmail: Mail, slack: MessagesSquare, notion: BookText }

function Integrations() {
  return (
    <div className={styles.grid}>
      {externalServices.map(service => {
        const Icon = icons[service.id]
        const accounts = connections.filter(connection => connection.serviceId === service.id)
        const needsAttention = accounts.some(account => account.status === 'Needs attention')
        const status = needsAttention ? 'Needs attention' : accounts.length ? 'Connected' : 'Not connected'
        const tone = needsAttention ? 'warm' : accounts.length ? 'green' : 'neutral'

        return (
          <Card key={service.id} className={styles.item}>
            <div className={styles.itemTop}>
              <span className={styles.tile}><Icon size={20} aria-hidden="true" /></span>
              <Badge tone={tone}>{status}</Badge>
            </div>
            <h2>{service.name}</h2>
            <p>{service.description}</p>
            <div className={styles.details}><span>{service.category}</span><span>{accounts.length} {accounts.length === 1 ? 'connection' : 'connections'}</span></div>
          </Card>
        )
      })}
    </div>
  )
}

function Connections() {
  return (
    <Table label="Service connections" columns={['Service', 'Account display name', 'Connected by', 'Status', 'Last updated']}>
      {connections.map(connection => (
        <tr key={connection.id}>
          <td><strong>{externalServices.find(service => service.id === connection.serviceId)?.name ?? 'Unknown service'}</strong></td>
          <td>{connection.account}</td><td>{connection.connectedBy}</td>
          <td><Badge tone={connection.status === 'Connected' ? 'green' : 'warm'}>{connection.status}</Badge></td>
          <td>{connection.updated}</td>
        </tr>
      ))}
    </Table>
  )
}

export function IntegrationDirectory() {
  return <Tabs label="Integration service views" tabs={[
    { label: 'Integrations', content: <Integrations /> },
    { label: 'Connections', content: <Connections /> },
  ]} />
}
