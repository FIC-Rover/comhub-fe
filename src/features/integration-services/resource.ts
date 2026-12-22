import { Plug } from 'lucide-react'
import type { ResourceModule } from '../../types/resource'

export const integrationServicesResource = {
  slug: 'integration-services',
  label: 'Integration Services',
  description: 'Connectors and integration services',
  area: 'platform',
  icon: Plug,
} as const satisfies ResourceModule
