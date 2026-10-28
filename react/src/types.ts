export type Role = 'faculty' | 'education' | 'academic'

export type PlanStatus = 'draft' | 'submitted' | 'reverted' | 'accepted'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface Unit {
  id: string
  name: string
  subUnits: [string, string, string]
  learningModes: string[]
  assessment: string
}

export type SkillCategory =
  | 'technical'
  | 'digital'
  | 'sustainability'
  | 'cognitive'
  | 'practical'
  | 'graduate'

export interface SkillItem {
  id: string
  text: string
  unitIds: string[]
}

export interface HistoryEntry {
  at: string
  by: string
  status: PlanStatus
  note?: string
}

export interface UnitPlan {
  id: string
  facultyId: string
  facultyName: string
  facultyEmail: string
  department: string
  program: string
  semester: string
  level: string
  title: string
  facilitatorName: string
  credits: number | null
  totalHours: number | null
  unitsCount: number | null
  practicalHours: number | null
  units: Unit[]
  skills: Record<SkillCategory, SkillItem[]>
  status: PlanStatus
  createdAt: string
  updatedAt: string
  submittedAt?: string
  reviewedAt?: string
  reviewNote?: string
  /** Set by Education on an accepted plan to make it publicly viewable. */
  publishedAt?: string
  history: HistoryEntry[]
}

export interface Department {
  id: string
  name: string
  programs: string[]
}

/** Option lists faculty pick from; maintained by Education. */
export interface Catalog {
  departments: Department[]
  semesters: string[]
  levels: string[]
}
