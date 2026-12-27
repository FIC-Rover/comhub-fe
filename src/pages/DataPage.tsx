import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { FileExplorer } from '@/features/data/FileExplorer'

export function DataPage() {
  return (
    <>
      <PageHeader title={navigation.data.label} description="Browse and manage files in your Google Drive." />
      <FileExplorer />
    </>
  )
}
