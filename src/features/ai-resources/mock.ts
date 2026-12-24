export const modelTypes = ['Language', 'Embedding', 'Vision'] as const

interface ModelProvider {
  id: 'northstar' | 'cedar' | 'harbor'
  name: string
  connection: 'Configured' | 'Not configured'
}

interface AiModel {
  name: string
  providerId: ModelProvider['id']
  type: typeof modelTypes[number]
  capabilities: string[]
  availability: 'Available' | 'Planned'
}

export const providers: ModelProvider[] = [
  { id: 'northstar', name: 'Northstar AI', connection: 'Configured' },
  { id: 'cedar', name: 'Cedar Models', connection: 'Configured' },
  { id: 'harbor', name: 'Harbor Compute', connection: 'Not configured' },
]

export const models: AiModel[] = [
  { name: 'Northstar Chat', providerId: 'northstar', type: 'Language', capabilities: ['Text generation', 'Summarization'], availability: 'Available' },
  { name: 'Northstar Embed', providerId: 'northstar', type: 'Embedding', capabilities: ['Text embeddings'], availability: 'Available' },
  { name: 'Cedar Vision', providerId: 'cedar', type: 'Vision', capabilities: ['Image understanding', 'OCR'], availability: 'Available' },
  { name: 'Cedar Text', providerId: 'cedar', type: 'Language', capabilities: ['Text generation'], availability: 'Available' },
  { name: 'Harbor Embed', providerId: 'harbor', type: 'Embedding', capabilities: ['Text embeddings'], availability: 'Planned' },
]
