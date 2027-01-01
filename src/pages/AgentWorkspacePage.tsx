import { PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { AgentWorkspace } from '@/features/agent-workspace/AgentWorkspace'

export function AgentWorkspacePage() {
  return (
    <>
      <PageHeader title={navigation.agentWorkspace.label} description="Find a specialist for the work you need to do." />
      <AgentWorkspace />
    </>
  )
}
