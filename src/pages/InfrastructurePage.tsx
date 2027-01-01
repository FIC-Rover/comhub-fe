import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { SandboxWorkspace } from '@/features/infrastructure/SandboxWorkspace'

export function InfrastructurePage() {
  return (
    <>
      <PageHeader title={navigation.infrastructure.label} description="Create isolated environments for short-lived workloads." />
      <SandboxWorkspace />
    </>
  )
}
