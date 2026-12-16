import { UNIT_COLORS } from './constants'
import type { PlanContent, Role, UnitPlan } from './types'

export function formatDate(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/** Roles that review plans and manage staff and the catalogue. */
export const isManager = (role: Role) => role === 'education' || role === 'admin'

/** Portal Admin shares Education's pages. */
export const homePath = (role: Role) => (role === 'viewer' ? '/' : isManager(role) ? '/education' : `/${role}`)

export const unitColor = (index: number) => UNIT_COLORS[index % UNIT_COLORS.length]

/** Units actually in use, as set by the "Units" field. */
export const activeUnits = (plan: PlanContent) => plan.units.slice(0, plan.unitsCount ?? 0)

export const canFacultyEdit = (plan: UnitPlan) =>
  plan.status === 'draft' || plan.status === 'reverted'

