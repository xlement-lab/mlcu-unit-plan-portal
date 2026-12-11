import type { Timestamp } from 'firebase/firestore'

/** Roles that can be given on the Staff page. */
export type AssignableRole = 'faculty' | 'education' | 'overview'

/** 'admin' is shown as Portal Admin. It has Education's access and is only set in the Firebase console. */
export type StaffRole = AssignableRole | 'admin'

/** Viewers (e.g. students) sign in with a university email and only see published plans. */
export type Role = StaffRole | 'viewer'

export type PlanStatus = 'draft' | 'submitted' | 'reverted' | 'accepted'

/** A signed-in person. The id is their lower-case email. */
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
  teacherActivity: string
  studentActivity: string
  domainSkills: string
  specificSkills: string
  assessment: string
  teachingMethods: string
  /** One resource per line; http(s) links are made clickable. */
  resources: string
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

/** The plan itself, without any review information. */
export interface PlanContent {
  id: string
  department: string
  program: string
  semester: string
  level: string
  title: string
  facilitatorName: string
  competencies: string
  credits: number | null
  totalHours: number | null
  unitsCount: number | null
  practicalHours: number | null
  units: Unit[]
  skills: Record<SkillCategory, SkillItem[]>
}

export interface UnitPlan extends PlanContent {
  /** The faculty member's email, which is their user id. */
  facultyId: string
  facultyName: string
  facultyEmail: string
  status: PlanStatus
  createdAt: string
  updatedAt: string
  submittedAt?: string
  reviewedAt?: string
  reviewNote?: string
  /** Set by Education on an accepted plan to show it to everyone with a university email. */
  publishedAt?: string
  history: HistoryEntry[]
}

/** The copy students can read. Never add review notes, history or emails here. */
export interface PublishedPlan extends PlanContent {
  publishedAt: string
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

/** Someone on the staff list, stored under their lower-case email. */
export interface StaffMember {
  email: string
  name: string
  role: StaffRole
}

/** A university account that signed in without being on the staff list. */
export interface SignIn {
  email: string
  name: string
  lastSignIn: Timestamp
}
