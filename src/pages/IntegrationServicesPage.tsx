import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { IntegrationDirectory } from '@/features/integration-services/IntegrationDirectory'

export function IntegrationServicesPage() {
  return (
    <>
      <PageHeader title={navigation.integrationServices.label} description="Explore external services and their sample account connections." />
      <IntegrationDirectory />
    </>
  )
}
