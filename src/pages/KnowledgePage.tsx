import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { KnowledgeLibrary } from '@/features/knowledge/KnowledgeLibrary'

export function KnowledgePage() {
  return (
    <>
      <PageHeader title={navigation.knowledge.label} description="Browse knowledge bases and check how their documents are being processed." />
      <KnowledgeLibrary />
    </>
  )
}
