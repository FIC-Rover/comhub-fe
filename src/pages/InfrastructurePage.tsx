import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { InfrastructureInventory } from '@/features/infrastructure/InfrastructureInventory'

export function InfrastructurePage() {
  return (
    <>
      <PageHeader title={navigation.infrastructure.label} description="Browse the workspace inventory of devices, virtual machines and networks." />
      <InfrastructureInventory />
    </>
  )
}
