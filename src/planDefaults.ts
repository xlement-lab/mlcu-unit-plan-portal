import { UNIT_CREDITS } from './constants'
import type { Catalog, Framework, Unit, UnitPlan, User } from './types'

export const newId = () => crypto.randomUUID()

/** Used until Education first edits the catalogue. */
export const DEFAULT_CATALOG: Catalog = {
  departments: [
    { id: 'd-edu', name: 'Education', programs: ['B.Ed.', 'M.Ed.'] },
    { id: 'd-sw', name: 'Social Work', programs: ['B.A.', 'M.S.W.'] },
    { id: 'd-cs', name: 'Computer Science', programs: ['BCA', 'B.Sc.'] },
    { id: 'd-com', name: 'Commerce', programs: ['B.Com.'] },
  ],
  semesters: ['1', '2', '3', '4', '5', '6', '7', '8'],
  levels: ['4.5', '5', '5.5', '6', '6.5'],
}

export const emptyUnit = (): Unit => ({
  id: newId(),
  name: '',
  credits: UNIT_CREDITS,
  totalHours: null,
  theoryHours: null,
  assessment: '',
  skills: [],
  teachingMethods: '',
  learningSpace: '',
})

export const emptyFramework = (): Framework => ({
  skills: [],
  wefLevel: '',
  nheqfLevel: '',
  learningOutcomes: '',
  graduateAttributes: '',
  lifewideLearning: '',
})

export function emptyPlan(user: User): UnitPlan {
  const now = new Date().toISOString()
  return {
    id: newId(),
    facultyId: user.id,
    facultyName: user.name,
    facultyEmail: user.email,
    department: '',
    program: '',
    semester: '',
    level: '',
    title: '',
    facilitatorName: '',
    competencies: '',
    credits: null,
    totalHours: null,
    unitsCount: 4,
    units: [emptyUnit(), emptyUnit(), emptyUnit(), emptyUnit()],
    framework: emptyFramework(),
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    history: [],
  }
}
