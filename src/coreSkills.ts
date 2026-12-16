// Core skills in 2027 — colour codes and data taken from samples/Core skills 2027.pdf
// (World Economic Forum, Future of Jobs Survey, Figure 3.3).
// The sample is a scanned image, so each hex is the median colour sampled from its bars.

export type CoreSkillCategory = 'business' | 'energy' | 'human' | 'maker' | 'technology'

export const CORE_SKILL_CATEGORIES: Record<CoreSkillCategory, { label: string; color: string }> = {
  business: { label: 'Business and management skills', color: '#2963D9' },
  energy: { label: 'Energy and resource transition skills', color: '#286348' },
  human: { label: 'Human-centric skills', color: '#003362' },
  maker: { label: 'Maker skills', color: '#E34E17' },
  technology: { label: 'Technology skills', color: '#442469' },
}

// Share of surveyed employers (%) who consider each skill a core skill, in chart order.
export const CORE_SKILLS_2027: { skill: string; category: CoreSkillCategory; share: number }[] = [
  { skill: 'AI literacy', category: 'technology', share: 53 },
  { skill: 'AI, automation and data application', category: 'technology', share: 52 },
  { skill: 'Agility, flexibility and resilience', category: 'human', share: 46 },
  { skill: 'Analytical and systems thinking', category: 'human', share: 45 },
  { skill: 'Creative thinking', category: 'human', share: 42 },
  { skill: 'Leadership and social influence', category: 'human', share: 39 },
  { skill: 'Curiosity and lifelong learning', category: 'human', share: 39 },
  { skill: 'Collaboration', category: 'human', share: 39 },
  { skill: 'Technological literacy (excluding AI)', category: 'technology', share: 33 },
  { skill: 'Customer service and service orientation', category: 'business', share: 31 },
  { skill: 'Motivation and self-awareness', category: 'human', share: 30 },
  { skill: 'Active listening and empathy', category: 'human', share: 30 },
  { skill: 'Talent management', category: 'business', share: 29 },
  { skill: 'Business ethics and governance', category: 'business', share: 29 },
  { skill: 'Verbal and written communication', category: 'human', share: 28 },
  { skill: 'Cybersecurity and networks', category: 'technology', share: 27 },
  { skill: 'Attention to detail and dependability', category: 'human', share: 26 },
  { skill: 'Quality and risk management', category: 'business', share: 26 },
  { skill: 'Financial and operations management', category: 'business', share: 20 },
  { skill: 'Economic and financial literacy', category: 'business', share: 20 },
  { skill: 'Mentoring and teaching', category: 'human', share: 18 },
  { skill: 'Sustainable resource management', category: 'energy', share: 17 },
  { skill: 'Mathematical and statistical thinking', category: 'human', share: 16 },
  { skill: 'Multilingualism', category: 'human', share: 15 },
  { skill: 'Design and user experience', category: 'technology', share: 14 },
  { skill: 'Programming', category: 'technology', share: 13 },
  { skill: 'Marketing and media', category: 'business', share: 12 },
  { skill: 'Operating equipment and machinery', category: 'maker', share: 11 },
  { skill: 'Autonomous systems application and design', category: 'technology', share: 11 },
  { skill: 'Energy and environmental systems literacy', category: 'energy', share: 11 },
  { skill: 'Assisting and caring', category: 'human', share: 9 },
  { skill: 'Energy and utilities management', category: 'energy', share: 7 },
  { skill: 'Handling and processing material resources', category: 'maker', share: 6 },
  { skill: 'Constructing and installing', category: 'maker', share: 6 },
]
