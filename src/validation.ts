import { MAX_COMPETENCIES, MAX_UNITS, SKILL_CATEGORIES, UNIT_DETAILS } from './constants'
import type { UnitPlan } from './types'
import { activeUnits, wordCount } from './utils'

export type Errors = Record<string, string>

// "Letters and spaces only" in the spec, loosened to allow basic punctuation
// because the spec's own examples use it (e.g. "Ms. Saphi"). Pending confirmation.
const TEXT = /^[A-Za-z .,'&()/-]*$/
const TEXT_MSG = 'Letters, spaces and basic punctuation only'

function text(errors: Errors, key: string, value: string, min: number, max: number) {
  const v = value.trim()
  if (!v) errors[key] = 'Required'
  else if (!TEXT.test(v)) errors[key] = TEXT_MSG
  else if (v.length < min || v.length > max) errors[key] = `Must be ${min}–${max} characters (now ${v.length})`
}

function num(errors: Errors, key: string, value: number | null) {
  if (value === null) errors[key] = 'Required'
  else if (value < 1 || value > 99) errors[key] = 'Must be a 1–2 digit number'
}

/** Full check run when a faculty member submits. Drafts can be saved incomplete. */
export function validatePlan(plan: UnitPlan): Errors {
  const e: Errors = {}

  for (const key of ['department', 'program', 'semester', 'level'] as const) {
    if (!plan[key]) e[key] = 'Required'
  }
  text(e, 'title', plan.title, 2, 20)
  text(e, 'facilitatorName', plan.facilitatorName, 2, 50)
  const competencies = plan.competencies.trim()
  if (!competencies) e.competencies = 'Required'
  else if (competencies.length > MAX_COMPETENCIES) e.competencies = `Max ${MAX_COMPETENCIES} characters`
  num(e, 'credits', plan.credits)
  num(e, 'totalHours', plan.totalHours)
  num(e, 'unitsCount', plan.unitsCount)
  num(e, 'practicalHours', plan.practicalHours)
  if (plan.unitsCount && plan.unitsCount > MAX_UNITS) e.unitsCount = `This mock-up supports up to ${MAX_UNITS} units`

  activeUnits(plan).forEach((unit, i) => {
    const p = `units.${i}`
    text(e, `${p}.name`, unit.name, 20, 50)
    unit.subUnits.forEach((sub, j) => text(e, `${p}.subUnits.${j}`, sub, 20, 100))
    // Not limited to TEXT: these need digits, line breaks and links.
    for (const { key, max } of UNIT_DETAILS) {
      const v = unit[key].trim()
      if (!v) e[`${p}.${key}`] = 'Required'
      else if (v.length > max) e[`${p}.${key}`] = `Max ${max} characters`
    }
  })

  for (const { key } of SKILL_CATEGORIES) {
    const items = plan.skills[key]
    const words = items.reduce((n, item) => n + wordCount(item.text), 0)
    if (items.length === 0) e[`skills.${key}`] = 'Add at least one'
    else if (words > 50) e[`skills.${key}`] = `Max 50 words (now ${words})`
    else if (items.some((item) => !item.text.trim())) e[`skills.${key}`] = 'Remove or fill empty items'
    else if (items.some((item) => !TEXT.test(item.text))) e[`skills.${key}`] = TEXT_MSG
  }

  return e
}
