import { Inbox } from 'lucide-react'
import ResourceLayout from '../../components/resources/ResourceLayout'
import EmptyState from '../../components/ui/EmptyState'
import { peopleOrganizationResource } from './resource'

export default function PeopleOrganizationPage() {
  return (
    <ResourceLayout resource={peopleOrganizationResource}>
      <EmptyState icon={Inbox} title="No people or teams yet" description="People and teams will appear here." />
    </ResourceLayout>
  )
}
