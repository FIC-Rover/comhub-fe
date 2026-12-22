import { Server } from 'lucide-react'
import type { ResourceModule } from '../../types/resource'

export const infrastructureResource = {
  slug: 'infrastructure',
  label: 'Infrastructure',
  description: 'Environments and infrastructure',
  area: 'platform',
  icon: Server,
} as const satisfies ResourceModule
