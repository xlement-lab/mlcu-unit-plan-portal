import type { PlanStatus, StaffRole, WefLevel } from './types'

/** Must match the domain in firestore.rules, which is what actually enforces it. */
export const UNIVERSITY_DOMAIN = 'mlcuniv.in'

/** Served from public/. */
export const LOGO_URL = `${import.meta.env.BASE_URL}we-dare-we-risemlcu-logo.png`

// Placeholder colours until the final unit colour codes are supplied.
export const UNIT_COLORS = [
  '#ff6ec7',
  '#ffd84d',
  '#00b85c',
  '#38b6ff',
  '#a78bfa',
  '#fb923c',
  '#2dd4bf',
  '#f87171',
]

export const MAX_UNITS = UNIT_COLORS.length

export const ROLE_LABELS: Record<StaffRole, string> = {
  faculty: 'Faculty',
  education: 'Education',
  overview: 'Overview',
  admin: 'Portal Admin',
}

export const MAX_COMPETENCIES = 200

/** Every unit is worth this many credits. */
export const UNIT_CREDITS = 1

export type UnitDetailKey = 'assessment' | 'teachingMethods' | 'learningSpace'

/**
 * Free-text fields under each unit's hours. Drives the editor, validation and the sheet.
 * The unit's WEF skills are shown right after the field named by UNIT_SKILLS_AFTER.
 */
export const UNIT_SKILLS_AFTER: UnitDetailKey = 'assessment'

export const UNIT_DETAILS: { key: UnitDetailKey; label: string; max: number; rows: number; hint: string }[] = [
  { key: 'assessment', label: 'Assessments', max: 100, rows: 2, hint: 'e.g. Test, Quiz, Presentation' },
  { key: 'teachingMethods', label: 'Methods', max: 200, rows: 2, hint: 'e.g. Lecture, Group discussion' },
  { key: 'learningSpace', label: 'Learning space', max: 100, rows: 2, hint: 'e.g. Classroom, Lab, Field visit' },
]

export const WEF_LEVELS: { key: WefLevel; label: string }[] = [
  { key: 'foundational', label: 'Foundational' },
  { key: 'experiential', label: 'Experiential' },
  { key: 'advanced', label: 'Advanced' },
]

export const NHEQF_LEVELS = ['4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8']

/** Free-text fields of the competencies and skills framework, after its skills and levels. */
export const FRAMEWORK_TEXT: { key: 'learningOutcomes' | 'graduateAttributes' | 'lifewideLearning'; label: string; max: number; hint: string }[] = [
  { key: 'learningOutcomes', label: 'NHEQF learning outcomes', max: 500, hint: 'What learners will know and be able to do' },
  { key: 'graduateAttributes', label: 'Graduate attributes', max: 300, hint: 'e.g. Critical thinking, Digital literacy' },
  { key: 'lifewideLearning', label: 'Lifewide learning', max: 300, hint: 'Learning beyond the classroom, e.g. clubs, community work' },
]

export const STATUS_LABELS: Record<PlanStatus, string> = {
  draft: 'Draft',
  submitted: 'Awaiting review',
  reverted: 'Changes requested',
  accepted: 'Accepted',
}
