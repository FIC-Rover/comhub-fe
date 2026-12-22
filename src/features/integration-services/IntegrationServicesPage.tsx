import { Inbox } from 'lucide-react'
import ResourceLayout from '../../components/resources/ResourceLayout'
import EmptyState from '../../components/ui/EmptyState'
import { integrationServicesResource } from './resource'

export default function IntegrationServicesPage() {
  return (
    <ResourceLayout resource={integrationServicesResource}>
      <EmptyState icon={Inbox} title="No integration services yet" description="Connectors and integration services will appear here." />
    </ResourceLayout>
  )
}
