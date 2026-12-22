import { Inbox } from 'lucide-react'
import ResourceLayout from '../../components/resources/ResourceLayout'
import EmptyState from '../../components/ui/EmptyState'
import { toolsCapabilitiesResource } from './resource'

export default function ToolsCapabilitiesPage() {
  return (
    <ResourceLayout resource={toolsCapabilitiesResource}>
      <EmptyState icon={Inbox} title="No tools or capabilities yet" description="Reusable tools and capabilities will appear here." />
    </ResourceLayout>
  )
}
