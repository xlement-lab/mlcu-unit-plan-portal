import type { CSSProperties } from 'react'
import { UNIT_COLORS } from './constants'
import type { PlanContent, Role, SkillItem, Unit, UnitPlan } from './types'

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

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

export const canFacultyEdit = (plan: UnitPlan) =>
  plan.status === 'draft' || plan.status === 'reverted'

/** Background style for a skill item: tinted with its units' colours, neutral if unlinked. */
export function linkedStyle(item: SkillItem, units: Unit[]): CSSProperties {
  const colors = item.unitIds
    .map((id) => units.findIndex((u) => u.id === id))
    .filter((i) => i >= 0)
    .sort((a, b) => a - b)
    .map(unitColor)
  if (colors.length === 0) return {}
  const step = 100 / colors.length
  const stripe = colors.map((c, i) => `${c} ${i * step}% ${(i + 1) * step}%`).join(', ')
  return {
    borderImage: `linear-gradient(to bottom, ${stripe}) 1`,
    background: `color-mix(in srgb, ${colors[0]} 16%, var(--card))`,
  }
}
