import { Bot } from 'lucide-react'
import type { ResourceModule } from '../../types/resource'

export const aiModelsAgentsResource = {
  slug: 'ai-models-agents',
  label: 'AI Models & Agents',
  description: 'Models and AI agents',
  area: 'data-ai',
  icon: Bot,
} as const satisfies ResourceModule
