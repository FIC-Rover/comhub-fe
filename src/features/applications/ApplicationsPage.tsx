import { Inbox } from 'lucide-react'
import ResourceLayout from '../../components/resources/ResourceLayout'
import EmptyState from '../../components/ui/EmptyState'
import { applicationsResource } from './resource'

export default function ApplicationsPage() {
  return (
    <ResourceLayout resource={applicationsResource}>
      <EmptyState icon={Inbox} title="No applications yet" description="Company software and internal apps will appear here." />
    </ResourceLayout>
  )
}
