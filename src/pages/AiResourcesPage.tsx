import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { AiDirectory } from '@/features/ai-resources/AiDirectory'

export function AiResourcesPage() {
  return (
    <>
      <PageHeader title={navigation.aiResources.label} description="Explore sample AI models, provider availability and connection statuses." />
      <AiDirectory />
    </>
  )
}
