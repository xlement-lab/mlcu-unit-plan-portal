import { FRAMEWORK_TEXT, MAX_COMPETENCIES, MAX_UNITS, UNIT_DETAILS } from './constants'
import type { UnitPlan } from './types'
import { activeUnits } from './utils'

export type Errors = Record<string, string>

// "Letters and spaces only" in the spec, loosened to allow basic punctuation
// because the spec's own examples use it (e.g. "Ms. Name"). Pending confirmation.
const TEXT = /^[A-Za-z .,'&()/-]*$/
const TEXT_MSG = 'Letters, spaces and basic punctuation only'

function text(errors: Errors, key: string, value: string, min: number, max: number) {
  const v = value.trim()
  if (!v) errors[key] = 'Required'
  else if (!TEXT.test(v)) errors[key] = TEXT_MSG
  else if (v.length < min || v.length > max) errors[key] = `Must be ${min}–${max} characters (now ${v.length})`
}

function num(errors: Errors, key: string, value: number | null, maxDigits = 2) {
  if (value === null) errors[key] = 'Required'
  else if (value < 1 || value >= 10 ** maxDigits) errors[key] = `Must be a 1–${maxDigits} digit number`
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
  num(e, 'totalHours', plan.totalHours, 3)
  num(e, 'unitsCount', plan.unitsCount)
  if (plan.unitsCount && plan.unitsCount > MAX_UNITS) e.unitsCount = `This mock-up supports up to ${MAX_UNITS} units`

  activeUnits(plan).forEach((unit, i) => {
    const p = `units.${i}`
    text(e, `${p}.name`, unit.name, 20, 50)
    num(e, `${p}.credits`, unit.credits)
    num(e, `${p}.totalHours`, unit.totalHours)
    num(e, `${p}.theoryHours`, unit.theoryHours)
    if (unit.totalHours !== null && unit.theoryHours !== null && unit.theoryHours > unit.totalHours) {
      e[`${p}.theoryHours`] = 'Cannot be more than total hours'
    }
    if (unit.skills.length === 0) e[`${p}.skills`] = 'Pick at least one'
    // Not limited to TEXT: these may need digits.
    for (const { key, max } of UNIT_DETAILS) {
      const v = unit[key].trim()
      if (!v) e[`${p}.${key}`] = 'Required'
      else if (v.length > max) e[`${p}.${key}`] = `Max ${max} characters`
    }
  })

  const f = plan.framework
  if (f.skills.length === 0) e['framework.skills'] = 'Pick at least one'
  if (!f.wefLevel) e['framework.wefLevel'] = 'Required'
  if (!f.nheqfLevel) e['framework.nheqfLevel'] = 'Required'
  for (const { key, max } of FRAMEWORK_TEXT) {
    const value = f[key].trim()
    if (!value) e[`framework.${key}`] = 'Required'
    else if (value.length > max) e[`framework.${key}`] = `Max ${max} characters`
  }

  return e
}
