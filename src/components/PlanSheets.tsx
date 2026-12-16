import { Fragment } from 'react'
import { FRAMEWORK_TEXT, UNIT_DETAILS, UNIT_SKILLS_AFTER, WEF_LEVELS } from '../constants'
import type { PlanContent } from '../types'
import { activeUnits, unitColor } from '../utils'
import { WefSkillChips } from './WefSkills'

function Blank({ value }: { value: string | number | null }) {
  return value === null || value === '' ? <span className="blank">—</span> : <>{value}</>
}

export function OverviewSheet({ plan }: { plan: PlanContent }) {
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
      </dl>
      <div className="unit-grid">
        {units.map((unit, i) => (
          <article key={unit.id} className="unit-card">
            <span className="unit-pill" style={{ background: unitColor(i) }}>Unit {i + 1}</span>
            <h3 className="unit-name"><Blank value={unit.name} /></h3>
            <dl className="unit-foot">
              <dt>Credits</dt>
              <dd><Blank value={unit.credits} /></dd>
              <div className="pair">
                <div>
                  <dt>Total hours</dt>
                  <dd><Blank value={unit.totalHours} /></dd>
                </div>
                <div>
                  <dt>Theory hours</dt>
                  <dd><Blank value={unit.theoryHours} /></dd>
                </div>
              </div>
              {UNIT_DETAILS.map(({ key, label }) => (
                <Fragment key={key}>
                  <dt>{label}</dt>
                  <dd><Blank value={unit[key]} /></dd>
                  {key === UNIT_SKILLS_AFTER && (
                    <>
                      <dt>Skills</dt>
                      <dd>{unit.skills.length ? <WefSkillChips skills={unit.skills} /> : <Blank value="" />}</dd>
                    </>
                  )}
                </Fragment>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  )
}

export function SkillsSheet({ plan }: { plan: PlanContent }) {
  const f = plan.framework
  const wefLevel = WEF_LEVELS.find((l) => l.key === f.wefLevel)?.label ?? ''
  return (
    <section className="sheet">
      <h2 className="sheet-title small">Competencies &amp; skills framework</h2>
      <dl className="framework">
        <dt>Competencies</dt>
        <dd><Blank value={plan.competencies} /></dd>
        <dt>Skills</dt>
        <dd>{f.skills.length ? <WefSkillChips skills={f.skills} /> : <Blank value="" />}</dd>
        <div className="pair">
          <div>
            <dt>WEF level</dt>
            <dd><Blank value={wefLevel} /></dd>
          </div>
          <div>
            <dt>NHEQF level</dt>
            <dd><Blank value={f.nheqfLevel} /></dd>
          </div>
        </div>
        {FRAMEWORK_TEXT.map(({ key, label }) => (
          <Fragment key={key}>
            <dt>{label}</dt>
            <dd><Blank value={f[key]} /></dd>
          </Fragment>
        ))}
      </dl>
    </section>
  )
}
