import type { PublishedPlan, UnitPlan } from './types'

/** Copies only the plan itself, so review notes, history and emails never reach students. */
export const toPublished = (plan: UnitPlan, publishedAt: string): PublishedPlan => ({
  id: plan.id,
  department: plan.department,
  program: plan.program,
  semester: plan.semester,
  level: plan.level,
  title: plan.title,
  facilitatorName: plan.facilitatorName,
  competencies: plan.competencies,
  credits: plan.credits,
  totalHours: plan.totalHours,
  unitsCount: plan.unitsCount,
  practicalHours: plan.practicalHours,
  units: plan.units,
  skills: plan.skills,
  publishedAt,
})
