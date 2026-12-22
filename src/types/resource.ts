import type { LucideIcon } from 'lucide-react'

export type ResourceArea = 'company' | 'data-ai' | 'platform'

export interface ResourceModule {
  slug: string
  label: string
  description: string
  area: ResourceArea
  icon: LucideIcon
}
