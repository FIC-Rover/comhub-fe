import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { AiDirectory } from '@/features/ai-resources/AiDirectory'

export function AiResourcesPage() {
  return (
    <>
      <PageHeader title={navigation.aiResources.label} description="Browse OmniRoute models and manage your API keys." />
      <AiDirectory />
    </>
  )
}
