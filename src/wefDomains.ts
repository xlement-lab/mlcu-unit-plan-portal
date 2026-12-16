// WEF domains and their skills, as listed in samples/WEF domains and skills.png.
// Colours are the exact pill colours from that image; `text` is the label colour it uses on each pill.

export interface WefDomain {
  key: string
  label: string
  color: string
  text: '#fff' | '#000'
  skills: string[]
}

export const WEF_DOMAINS: WefDomain[] = [
  {
    key: 'cognitive',
    label: 'Cognitive skills',
    color: '#004E7A',
    text: '#fff',
    skills: ['Analytical thinking', 'Creative thinking', 'Systems thinking', 'Multilingualism', 'Reading', 'Writing', 'Mathematics'],
  },
  {
    key: 'engagement',
    label: 'Engagement skills',
    color: '#C2E9FF',
    text: '#000',
    skills: ['Service orientation and customer service', 'Marketing and media'],
  },
  {
    key: 'ethics',
    label: 'Ethics',
    color: '#70CBFF',
    text: '#000',
    skills: ['Environmental stewardship', 'Global citizenship'],
  },
  {
    key: 'management',
    label: 'Management skills',
    color: '#CCA300',
    text: '#fff',
    skills: ['Talent management', 'Resource management and operations', 'Quality control'],
  },
  {
    key: 'physical',
    label: 'Physical abilities',
    color: '#457A00',
    text: '#fff',
    skills: ['Manual dexterity', 'Endurance', 'Precision', 'Sensory processing abilities'],
  },
  {
    key: 'selfEfficacy',
    label: 'Self efficacy',
    color: '#B174E7',
    text: '#000',
    skills: [
      'Resilience',
      'Flexibility and agility',
      'Motivation',
      'Self awareness',
      'Curiosity and lifelong learning',
      'Dependability and attention to detail',
    ],
  },
  {
    key: 'technology',
    label: 'Technology skills',
    color: '#6B1FAD',
    text: '#fff',
    skills: ['Technological literacy', 'AI and big data', 'Networks and cybersecurity', 'Design and user experience', 'Programming'],
  },
  {
    key: 'workingWithOthers',
    label: 'Working with others',
    color: '#E2CBF6',
    text: '#000',
    skills: ['Leadership and social influence', 'Empathy and active listening', 'Teaching and mentoring'],
  },
]

/** The domain a skill belongs to, by skill name. */
export const domainOf = (skill: string): WefDomain | undefined => WEF_DOMAINS.find((d) => d.skills.includes(skill))
