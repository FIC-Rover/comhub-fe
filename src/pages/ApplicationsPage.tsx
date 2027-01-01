import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { ApplicationCatalog } from '@/features/applications/ApplicationCatalog'

export function ApplicationsPage() {
  return (
    <>
      <PageHeader title={navigation.applications.label} description="Browse and connect to the MCP servers that expose tools from your internal systems." />
      <ApplicationCatalog />
    </>
  )
}
