import researchPortrait from './portraits/research.webp'
import dataPortrait from './portraits/data.webp'
import operationsPortrait from './portraits/operations.webp'

export type SystemAgent = {
  id: string
  name: string
  specialty: string
  mission: string
  description: string
  tone: 'sage' | 'blue' | 'peach'
  portrait?: string
}

export const systemAgents: SystemAgent[] = [
  {
    id: 'research',
    name: 'Research Assistant',
    specialty: 'Research & synthesis',
    mission: 'Make sense of your sources',
    description: 'Bring together information from multiple sources, identify key findings, and turn them into a clear brief.',
    tone: 'sage',
    portrait: researchPortrait,
  },
  {
    id: 'data',
    name: 'Data Analyst',
    specialty: 'Metrics & reporting',
    mission: 'Understand what your data is telling you',
    description: 'Explore changes in your metrics, surface patterns worth investigating, and share the findings in plain language.',
    tone: 'blue',
    portrait: dataPortrait,
  },
  {
    id: 'operations',
    name: 'Operations Planner',
    specialty: 'Projects & workflows',
    mission: 'Give every project a clear next step',
    description: 'Break down a goal into milestones, clarify who owns each step, and prepare a handoff the next person can use.',
    tone: 'peach',
    portrait: operationsPortrait,
  },
]
