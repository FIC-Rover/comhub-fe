import { Wrench } from 'lucide-react'
import type { ResourceModule } from '../../types/resource'

export const toolsCapabilitiesResource = {
  slug: 'tools-capabilities',
  label: 'Tools & Capabilities',
  description: 'Reusable tools and capabilities',
  area: 'platform',
  icon: Wrench,
} as const satisfies ResourceModule
