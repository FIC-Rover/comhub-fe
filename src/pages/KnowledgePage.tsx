import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { KnowledgeLibrary } from '@/features/knowledge/KnowledgeLibrary'

export function KnowledgePage() {
  return (
    <>
      <PageHeader title={navigation.knowledge.label} description="WeKnora indexes the files in your personal knowledge base so they can be searched later." />
      <KnowledgeLibrary />
    </>
  )
}
