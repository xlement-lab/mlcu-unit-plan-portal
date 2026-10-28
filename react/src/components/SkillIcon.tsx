import type { ReactNode } from 'react'
import type { SkillCategory } from '../types'

const paths: Record<SkillCategory, ReactNode> = {
  technical: (
    <>
      <rect x="3" y="5" width="13" height="9" rx="1" />
      <path d="M1 17h17" />
      <circle cx="19" cy="9" r="2.5" />
      <path d="M19 5v1.5M19 11.5V13M15 9h1.5M21.5 9H23" />
    </>
  ),
  digital: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1" />
      <rect x="10" y="10" width="4" height="4" />
      <path d="M9 7V3M12 7V3M15 7V3M9 21v-4M12 21v-4M15 21v-4M7 9H3M7 12H3M7 15H3M21 9h-4M21 12h-4M21 15h-4" />
    </>
  ),
  sustainability: (
    <>
      <path d="M8.5 4.5 12 2l3.5 5.5" />
      <path d="M17 11l3 5-2 3.5h-5" />
      <path d="M11 19.5H5l-2-3.5 3-5" />
      <path d="M14 6l1.5 1.5L17 5.5M15 19.5l-2 2V17.5M5 13.5l1-2.5 2.5 1" />
    </>
  ),
  cognitive: (
    <>
      <path d="M6 21v-3a7 7 0 1 1 10-6.3V13l2 3h-2v3h-3v2" />
      <circle cx="11" cy="10" r="2" />
      <path d="M11 6v1.5M11 12.5V14M7 10h1.5M13.5 10H15" />
    </>
  ),
  practical: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
    </>
  ),
  graduate: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19M4.5 7h15M4.5 17h15" />
    </>
  ),
}

export function SkillIcon({ category }: { category: SkillCategory }) {
  return (
    <svg className="skill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[category]}
    </svg>
  )
}
