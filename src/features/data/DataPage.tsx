import { Inbox } from 'lucide-react'
import ResourceLayout from '../../components/resources/ResourceLayout'
import EmptyState from '../../components/ui/EmptyState'
import { dataResource } from './resource'

export default function DataPage() {
  return (
    <ResourceLayout resource={dataResource}>
      <EmptyState icon={Inbox} title="No data resources yet" description="Datasets and data sources will appear here." />
    </ResourceLayout>
  )
}
