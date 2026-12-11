import type { PlanStatus, SkillCategory, StaffRole, Unit } from './types'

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

export type UnitDetailKey = Exclude<keyof Unit, 'id' | 'name' | 'subUnits'>

/** Free-text fields under each unit's sub units. Drives the editor, validation and the sheet. */
export const UNIT_DETAILS: { key: UnitDetailKey; label: string; max: number; rows: number; hint: string }[] = [
  { key: 'teacherActivity', label: 'Suggested activity: teacher', max: 300, rows: 3, hint: 'e.g. Show a short video and lead a discussion' },
  { key: 'studentActivity', label: 'Suggested activity: student', max: 300, rows: 3, hint: 'e.g. Role play in small groups' },
  { key: 'domainSkills', label: 'Domain skills', max: 200, rows: 2, hint: 'Skills of the subject area' },
  { key: 'specificSkills', label: 'Specific skills', max: 200, rows: 2, hint: 'Skills particular to this unit' },
  { key: 'assessment', label: 'Assessment', max: 100, rows: 2, hint: 'e.g. Test, Quiz, Presentation' },
  { key: 'teachingMethods', label: 'Methods of teaching-learning', max: 200, rows: 2, hint: 'e.g. Lecture, Group discussion' },
  { key: 'resources', label: 'Learning resources', max: 1000, rows: 4, hint: 'One per line: papers, articles, YouTube links' },
]

// Placeholder for the approved NHEQF Level 5.5 graduate attribute list.
export const GRADUATE_ATTRIBUTES = [
  'Disciplinary knowledge',
  'Communication skills',
  'Critical thinking',
  'Problem solving',
  'Research related skills',
  'Cooperation and teamwork',
  'Moral and ethical awareness',
  'Digital literacy',
  'Leadership readiness',
  'Lifelong learning',
  'Multicultural competence',
  'Environmental awareness',
]

export const SKILL_CATEGORIES: { key: SkillCategory; label: string }[] = [
  { key: 'technical', label: 'Technical skills' },
  { key: 'digital', label: 'Digital skills' },
  { key: 'sustainability', label: 'Sustainability skills' },
  { key: 'cognitive', label: 'Cognitive skills' },
  { key: 'practical', label: 'Practical skills' },
  { key: 'graduate', label: 'Graduate attributes' },
]

export const STATUS_LABELS: Record<PlanStatus, string> = {
  draft: 'Draft',
  submitted: 'Awaiting review',
  reverted: 'Changes requested',
  accepted: 'Accepted',
}
