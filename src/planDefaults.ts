import type { Catalog, SkillCategory, SkillItem, Unit, UnitPlan, User } from './types'

export const newId = () => crypto.randomUUID()

/** Used until Education first edits the catalogue. */
export const DEFAULT_CATALOG: Catalog = {
  departments: [
    { id: 'd-edu', name: 'Education', programs: ['B.Ed.', 'M.Ed.'] },
    { id: 'd-sw', name: 'Social Work', programs: ['B.A.', 'M.S.W.'] },
    { id: 'd-cs', name: 'Computer Science', programs: ['BCA', 'B.Sc.'] },
    { id: 'd-com', name: 'Commerce', programs: ['B.Com.'] },
  ],
  semesters: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'],
  levels: ['4.5', '5', '5.5', '6', '6.5'],
}

export const emptyUnit = (): Unit => ({
  id: newId(),
  name: '',
  subUnits: ['', '', ''],
  teacherActivity: '',
  studentActivity: '',
  domainSkills: '',
  specificSkills: '',
  assessment: '',
  teachingMethods: '',
  resources: '',
})

export const emptySkills = (): Record<SkillCategory, SkillItem[]> => ({
  technical: [],
  digital: [],
  sustainability: [],
  cognitive: [],
  practical: [],
  graduate: [],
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
    practicalHours: null,
    units: [emptyUnit(), emptyUnit(), emptyUnit(), emptyUnit()],
    skills: emptySkills(),
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    history: [],
  }
}
