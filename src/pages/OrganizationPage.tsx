import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { OrganizationDirectory } from '@/features/organization/OrganizationDirectory'

export function OrganizationPage() {
  return (
    <>
      <PageHeader title={navigation.organization.label} description="Explore the company structure, departments and people." />
      <OrganizationDirectory />
    </>
  )
}
