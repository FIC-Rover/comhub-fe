import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { FileExplorer } from '@/features/data/FileExplorer'

export function DataPage() {
  return (
    <>
      <PageHeader title={navigation.data.label} description="Browse workspace files and folders and inspect their metadata." />
      <FileExplorer />
    </>
  )
}
