import { Inbox } from 'lucide-react'
import ResourceLayout from '../../components/resources/ResourceLayout'
import EmptyState from '../../components/ui/EmptyState'
import { infrastructureResource } from './resource'

export default function InfrastructurePage() {
  return (
    <ResourceLayout resource={infrastructureResource}>
      <EmptyState icon={Inbox} title="No infrastructure resources yet" description="Infrastructure resources and environments will appear here." />
    </ResourceLayout>
  )
}
