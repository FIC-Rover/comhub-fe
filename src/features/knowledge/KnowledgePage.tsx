import { Inbox } from 'lucide-react'
import ResourceLayout from '../../components/resources/ResourceLayout'
import EmptyState from '../../components/ui/EmptyState'
import { knowledgeResource } from './resource'

export default function KnowledgePage() {
  return (
    <ResourceLayout resource={knowledgeResource}>
      <EmptyState icon={Inbox} title="No knowledge resources yet" description="Company documentation and guides will appear here." />
    </ResourceLayout>
  )
}
