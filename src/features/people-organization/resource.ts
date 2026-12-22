import { UsersRound } from 'lucide-react'
import type { ResourceModule } from '../../types/resource'

export const peopleOrganizationResource = {
  slug: 'people-organization',
  label: 'People & Organization',
  description: 'People, teams and departments',
  area: 'company',
  icon: UsersRound,
} as const satisfies ResourceModule
