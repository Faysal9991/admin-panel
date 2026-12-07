import type { NavGroup } from '@/components/layout/types'

export const navigationGroups = [
  'Overview',
  'Users & Access',
  'Agencies & Hosts',
  'Live Operations',
  'Economy',
  'Catalog & Benefits',
  'Communications & Delivery',
  'Administration',
  'Account',
] as const

// Add items only with implemented routes and backend capability checks.
// No domain/account feature is exposed in Step 02A.
export const productionNavigation: NavGroup[] = []
