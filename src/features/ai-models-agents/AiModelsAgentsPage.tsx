import { Inbox } from 'lucide-react'
import ResourceLayout from '../../components/resources/ResourceLayout'
import EmptyState from '../../components/ui/EmptyState'
import { aiModelsAgentsResource } from './resource'

export default function AiModelsAgentsPage() {
  return (
    <ResourceLayout resource={aiModelsAgentsResource}>
      <EmptyState icon={Inbox} title="No AI models or agents yet" description="AI models and agents will appear here." />
    </ResourceLayout>
  )
}
