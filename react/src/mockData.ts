import type { Catalog, SkillCategory, SkillItem, Unit, UnitPlan, User } from './types'

export const USERS: User[] = [
  { id: 'f1', name: 'Saphi Lyngdoh', email: 'saphi.lyngdoh@mlcu.edu.in', role: 'faculty' },
  { id: 'f2', name: 'Kevin Marak', email: 'kevin.marak@mlcu.edu.in', role: 'faculty' },
  { id: 'e1', name: 'Education Office', email: 'education@mlcu.edu.in', role: 'education' },
  { id: 'a1', name: 'Academic Section', email: 'academic@mlcu.edu.in', role: 'academic' },
]

export const newId = () => crypto.randomUUID()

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
  learningModes: [],
  assessment: '',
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

const u = (id: string, name: string, subUnits: [string, string, string], learningModes: string[], assessment: string): Unit => ({
  id,
  name,
  subUnits,
  learningModes,
  assessment,
})

const genderUnits = [
  u('g-u1', 'Understanding Sex or Gender', [
    'Biological characteristics and sex',
    'Social roles and gender identity',
    'Gender stereotypes in everyday life',
  ], ['Offline'], 'Test, Quiz'),
  u('g-u2', 'Gender, Family and Society', [
    'Socialisation within the family',
    'Gender and division of labour',
    'Community norms and expectations',
  ], ['Offline', 'Online'], 'Presentation'),
  u('g-u3', 'Gender Bias in Education', [
    'Hidden curriculum and textbooks',
    'Classroom interaction patterns',
    'Gender responsive teaching methods',
  ], ['Blended'], 'Assignment, Quiz'),
  u('g-u4', 'Gender in the Digital World', [
    'Representation in digital media',
    'Online harassment and safety',
    'Digital campaigns for awareness',
  ], ['Online'], 'Project, Presentation'),
]

const s = (id: string, text: string, unitIds: string[]): SkillItem => ({ id, text, unitIds })

export const MOCK_PLANS: UnitPlan[] = [
  {
    id: 'p1',
    facultyId: 'f1',
    facultyName: 'Saphi Lyngdoh',
    facultyEmail: 'saphi.lyngdoh@mlcu.edu.in',
    department: 'Education',
    program: 'B.Ed.',
    semester: 'II',
    level: '5.5',
    title: 'Gender sensitization',
    facilitatorName: 'Ms. Saphi',
    credits: 2,
    totalHours: 20,
    unitsCount: 4,
    practicalHours: 12,
    units: genderUnits,
    skills: {
      technical: [
        s('s1', 'Inclusive communication', ['g-u1', 'g-u2']),
        s('s2', 'Developing gender responsive learning materials', ['g-u3']),
      ],
      digital: [
        s('s3', 'Identifying gender bias in digital content', ['g-u4']),
        s('s4', 'Recognising online harassment', ['g-u4']),
      ],
      sustainability: [
        s('s5', 'Promoting gender equality', ['g-u2', 'g-u3']),
        s('s6', 'Fostering inclusive communities', []),
      ],
      cognitive: [
        s('s7', 'Recognising gender stereotypes', ['g-u1']),
        s('s8', 'Analysing social norms', ['g-u2']),
      ],
      practical: [
        s('s9', 'Applying gender sensitive approaches in daily life', ['g-u1', 'g-u3', 'g-u4']),
      ],
      graduate: [
        s('s10', 'Moral and ethical awareness', ['g-u1', 'g-u2']),
        s('s11', 'Multicultural competence', ['g-u3']),
      ],
    },
    status: 'submitted',
    createdAt: '2026-10-02T09:30:00.000Z',
    updatedAt: '2026-10-20T11:15:00.000Z',
    submittedAt: '2026-10-20T11:15:00.000Z',
    history: [
      { at: '2026-10-02T09:30:00.000Z', by: 'Saphi Lyngdoh', status: 'draft' },
      { at: '2026-10-20T11:15:00.000Z', by: 'Saphi Lyngdoh', status: 'submitted' },
    ],
  },
  {
    id: 'p2',
    facultyId: 'f1',
    facultyName: 'Saphi Lyngdoh',
    facultyEmail: 'saphi.lyngdoh@mlcu.edu.in',
    department: 'Education',
    program: 'B.Ed.',
    semester: 'III',
    level: '5.5',
    title: 'Inclusive education',
    facilitatorName: 'Ms. Saphi',
    credits: 4,
    totalHours: 40,
    unitsCount: 3,
    practicalHours: 10,
    units: [
      u('i-u1', 'Concept of Inclusive Education', ['Meaning, scope and need', 'Inclusion versus integration', 'Policies supporting inclusion'], ['Offline'], 'Test'),
      u('i-u2', 'Learners with Diverse Needs', ['Identifying learning difficulties', 'Sensory and physical impairments', 'Gifted and talented learners'], ['Blended'], 'Case study'),
      u('i-u3', 'Inclusive Classroom Practices', ['Universal design for learning', 'Adapting materials and tasks', 'Collaborative teaching models'], ['Offline'], 'Microteaching'),
    ],
    skills: {
      technical: [s('s20', 'Adapting lesson plans', ['i-u3'])],
      digital: [s('s21', 'Using assistive technology', ['i-u2'])],
      sustainability: [],
      cognitive: [s('s22', 'Empathy and perspective taking', ['i-u1', 'i-u2'])],
      practical: [],
      graduate: [s('s23', 'Cooperation and teamwork', ['i-u3'])],
    },
    status: 'reverted',
    createdAt: '2026-09-15T08:00:00.000Z',
    updatedAt: '2026-10-10T08:00:00.000Z',
    submittedAt: '2026-10-10T08:00:00.000Z',
    reviewedAt: '2026-10-14T13:40:00.000Z',
    reviewNote: 'Please add sustainability and practical skills, and link each skill to at least one unit.',
    history: [
      { at: '2026-09-15T08:00:00.000Z', by: 'Saphi Lyngdoh', status: 'draft' },
      { at: '2026-10-10T08:00:00.000Z', by: 'Saphi Lyngdoh', status: 'submitted' },
      {
        at: '2026-10-14T13:40:00.000Z',
        by: 'Education Office',
        status: 'reverted',
        note: 'Please add sustainability and practical skills, and link each skill to at least one unit.',
      },
    ],
  },
  {
    id: 'p3',
    facultyId: 'f1',
    facultyName: 'Saphi Lyngdoh',
    facultyEmail: 'saphi.lyngdoh@mlcu.edu.in',
    department: 'Social Work',
    program: 'B.A.',
    semester: 'I',
    level: '4.5',
    title: 'Community work',
    facilitatorName: 'Ms. Saphi',
    credits: 2,
    totalHours: null,
    unitsCount: 4,
    practicalHours: null,
    units: [
      u('c-u1', 'Introduction to Community Work', ['Meaning of community', '', ''], [], ''),
      u('c-u2', '', ['', '', ''], [], ''),
      u('c-u3', '', ['', '', ''], [], ''),
      u('c-u4', '', ['', '', ''], [], ''),
    ],
    skills: {
      technical: [],
      digital: [],
      sustainability: [],
      cognitive: [],
      practical: [],
      graduate: [],
    },
    status: 'draft',
    createdAt: '2026-10-25T10:00:00.000Z',
    updatedAt: '2026-10-26T16:20:00.000Z',
    history: [{ at: '2026-10-25T10:00:00.000Z', by: 'Saphi Lyngdoh', status: 'draft' }],
  },
  {
    id: 'p4',
    facultyId: 'f2',
    facultyName: 'Kevin Marak',
    facultyEmail: 'kevin.marak@mlcu.edu.in',
    department: 'Computer Science',
    program: 'BCA',
    semester: 'I',
    level: '5',
    title: 'Digital fluency',
    facilitatorName: 'Mr. Kevin Marak',
    credits: 4,
    totalHours: 45,
    unitsCount: 4,
    practicalHours: 20,
    units: [
      u('d-u1', 'Computer and Internet Basics', ['Parts of a computer system', 'Browsers, search and email', 'Files, folders and cloud storage'], ['Offline'], 'Lab test'),
      u('d-u2', 'Productivity Tools in Practice', ['Word processing for reports', 'Spreadsheets for data handling', 'Presentations that communicate'], ['Blended'], 'Assignment'),
      u('d-u3', 'Online Safety and Digital Ethics', ['Passwords and authentication', 'Recognising scams and phishing', 'Privacy and digital footprint'], ['Online'], 'Quiz'),
      u('d-u4', 'Collaboration in Digital Spaces', ['Shared documents and versioning', 'Video meetings and etiquette', 'Building a digital portfolio'], ['Online'], 'Project'),
    ],
    skills: {
      technical: [s('s30', 'Using productivity software', ['d-u2'])],
      digital: [s('s31', 'Safe use of online services', ['d-u3']), s('s32', 'Cloud collaboration', ['d-u1', 'd-u4'])],
      sustainability: [s('s33', 'Responsible digital consumption', ['d-u3'])],
      cognitive: [s('s34', 'Evaluating online information', ['d-u1', 'd-u3'])],
      practical: [s('s35', 'Building a digital portfolio', ['d-u4'])],
      graduate: [s('s36', 'Digital literacy', ['d-u1', 'd-u2', 'd-u3', 'd-u4'])],
    },
    status: 'accepted',
    createdAt: '2026-08-28T07:00:00.000Z',
    updatedAt: '2026-09-05T07:00:00.000Z',
    submittedAt: '2026-09-05T07:00:00.000Z',
    reviewedAt: '2026-09-09T10:00:00.000Z',
    reviewNote: 'Well structured. Approved.',
    publishedAt: '2026-09-10T09:00:00.000Z',
    history: [
      { at: '2026-08-28T07:00:00.000Z', by: 'Kevin Marak', status: 'draft' },
      { at: '2026-09-05T07:00:00.000Z', by: 'Kevin Marak', status: 'submitted' },
      { at: '2026-09-09T10:00:00.000Z', by: 'Education Office', status: 'accepted', note: 'Well structured. Approved.' },
    ],
  },
  {
    id: 'p5',
    facultyId: 'f2',
    facultyName: 'Kevin Marak',
    facultyEmail: 'kevin.marak@mlcu.edu.in',
    department: 'Education',
    program: 'B.Ed.',
    semester: 'I',
    level: '5.5',
    title: 'Childhood and growth',
    facilitatorName: 'Mr. Kevin Marak',
    credits: 4,
    totalHours: 40,
    unitsCount: 4,
    practicalHours: 8,
    units: genderUnits.map((unit) => ({ ...unit })),
    skills: {
      technical: [s('s40', 'Observing child behaviour', ['g-u1'])],
      digital: [s('s41', 'Recording observations digitally', ['g-u4'])],
      sustainability: [s('s42', 'Supporting inclusive play', ['g-u2'])],
      cognitive: [s('s43', 'Understanding developmental stages', ['g-u1', 'g-u3'])],
      practical: [s('s44', 'Planning age appropriate activities', ['g-u3'])],
      graduate: [s('s45', 'Disciplinary knowledge', ['g-u1', 'g-u2'])],
    },
    status: 'accepted',
    createdAt: '2026-08-01T07:00:00.000Z',
    updatedAt: '2026-08-12T07:00:00.000Z',
    submittedAt: '2026-08-12T07:00:00.000Z',
    reviewedAt: '2026-08-18T10:00:00.000Z',
    reviewNote: 'Approved.',
    publishedAt: '2026-08-20T10:00:00.000Z',
    history: [
      { at: '2026-08-01T07:00:00.000Z', by: 'Kevin Marak', status: 'draft' },
      { at: '2026-08-12T07:00:00.000Z', by: 'Kevin Marak', status: 'submitted' },
      { at: '2026-08-18T10:00:00.000Z', by: 'Education Office', status: 'accepted', note: 'Approved.' },
    ],
  },
]
