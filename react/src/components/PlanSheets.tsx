import { SKILL_CATEGORIES } from '../constants'
import type { SkillItem, Unit, UnitPlan } from '../types'
import { activeUnits, linkedStyle, unitColor } from '../utils'
import { SkillIcon } from './SkillIcon'

export function UnitTags({ item, units }: { item: SkillItem; units: Unit[] }) {
  return (
    <span className="unit-tags">
      {units.map((u, i) =>
        item.unitIds.includes(u.id) ? (
          <span key={u.id} className="unit-tag" style={{ background: unitColor(i) }}>
            U{i + 1}
          </span>
        ) : null,
      )}
    </span>
  )
}

function Blank({ value }: { value: string | number | null }) {
  return value === null || value === '' ? <span className="blank">—</span> : <>{value}</>
}

export function OverviewSheet({ plan }: { plan: UnitPlan }) {
  const units = activeUnits(plan)
  return (
    <section className="sheet">
      <div className="meta-pills">
        <span className="meta-pill" title="Department"><Blank value={plan.department} /></span>
        <span className="meta-pill" title="Program"><Blank value={plan.program} /></span>
        <span className="meta-pill" title="Semester">Semester <Blank value={plan.semester} /></span>
        <span className="meta-pill" title="Level">Level <Blank value={plan.level} /></span>
      </div>
      <h1 className="sheet-title">{plan.title || 'Untitled'}</h1>
      <p className="sheet-sub">Facilitator Name: <Blank value={plan.facilitatorName} /></p>
      <dl className="stats">
        <div><dt>Credits:</dt><dd><Blank value={plan.credits} /></dd></div>
        <div><dt>Total hours:</dt><dd><Blank value={plan.totalHours} /></dd></div>
        <div><dt>Units:</dt><dd><Blank value={plan.unitsCount} /></dd></div>
        <div><dt>Hours practical held:</dt><dd><Blank value={plan.practicalHours} /></dd></div>
      </dl>
      <div className="unit-grid">
        {units.map((unit, i) => (
          <article key={unit.id} className="unit-card">
            <span className="unit-pill" style={{ background: unitColor(i) }}>Unit {i + 1}</span>
            <h3 className="unit-name"><Blank value={unit.name} /></h3>
            <p className="label">Sub units</p>
            <ol className="sub-units">
              {unit.subUnits.map((s, j) => <li key={j}><Blank value={s} /></li>)}
            </ol>
            <div className="unit-foot">
              <p><span className="label">Learning mode</span> <Blank value={unit.learningModes.join(', ')} /></p>
              <p><span className="label">Assessment</span> <Blank value={unit.assessment} /></p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function SkillsSheet({ plan }: { plan: UnitPlan }) {
  const units = activeUnits(plan)
  return (
    <section className="sheet">
      <h2 className="sheet-title small">Competencies &amp; skills framework</h2>
      <div className="ratio-notes">
        <span>4 credits = 1 competency</span>
        <span>4 credits = 4 skills</span>
      </div>
      <div className="skill-grid">
        {SKILL_CATEGORIES.map(({ key, label }) => (
          <article key={key} className="skill-card">
            <h3 className="skill-head"><SkillIcon category={key} /> {label}</h3>
            {plan.skills[key].length === 0 ? (
              <p className="blank">Nothing added</p>
            ) : (
              <ul className="skill-list">
                {plan.skills[key].map((item) => (
                  <li key={item.id} className="skill-item" style={linkedStyle(item, units)}>
                    <span>{item.text}</span>
                    <UnitTags item={item} units={units} />
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
      <div className="legend">
        {units.map((u, i) => (
          <span key={u.id} className="legend-item">
            <span className="swatch" style={{ background: unitColor(i) }} /> Unit {i + 1}
          </span>
        ))}
        <span className="legend-item"><span className="swatch neutral" /> Not linked</span>
      </div>
    </section>
  )
}
