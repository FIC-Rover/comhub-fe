import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { ApplicationCatalog } from '@/features/applications/ApplicationCatalog'

export function ApplicationsPage() {
  return (
    <>
      <PageHeader title={navigation.applications.label} description="Explore internal tools and the capabilities they make available." />
      <ApplicationCatalog />
    </>
  )
}
