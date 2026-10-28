import type { PlanStatus, SkillCategory } from './types'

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

export const LEARNING_MODES = ['Online', 'Offline', 'Blended']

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
