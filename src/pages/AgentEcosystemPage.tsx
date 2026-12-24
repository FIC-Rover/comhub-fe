import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { AgentDirectory } from '@/features/agent-ecosystem/AgentDirectory'

export function AgentEcosystemPage() {
  return (
    <>
      <PageHeader title={navigation.agentEcosystem.label} description="Discover agents and their capabilities in the sample registry." />
      <AgentDirectory />
    </>
  )
}
