import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { AgentDirectory } from '@/features/agent-ecosystem/AgentDirectory'

export function AgentEcosystemPage() {
  return (
    <>
      <PageHeader title={navigation.agentEcosystem.label} description="Manage agents, MCP servers, skills, and prompts in your personal registry." />
      <AgentDirectory />
    </>
  )
}
