import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { IntegrationDirectory } from '@/features/integration-services/IntegrationDirectory'

export function IntegrationServicesPage() {
  return (
    <>
      <PageHeader title={navigation.integrationServices.label} description="Choose an integration and connect one or more accounts." />
      <IntegrationDirectory />
    </>
  )
}
