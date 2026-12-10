import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { SkillIcon } from '../components/SkillIcon'
import { GRADUATE_ATTRIBUTES, MAX_COMPETENCIES, MAX_UNITS, SKILL_CATEGORIES, UNIT_DETAILS } from '../constants'
import { emptyPlan, emptyUnit, newId } from '../planDefaults'
import { useStore } from '../store'
import type { SkillCategory, SkillItem, Unit, UnitPlan } from '../types'
import { activeUnits, canFacultyEdit, linkedStyle, unitColor, wordCount } from '../utils'
import { validatePlan, type Errors } from '../validation'

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

const counter = (value: string, max: number) => `${value.trim().length}/${max}`
const digits = (raw: string) => {
  const d = raw.replace(/\D/g, '').slice(0, 2)
  return d === '' ? null : Number(d)
}

/** Drop units beyond the "Units" count and any skill links pointing at them. */
function normalise(plan: UnitPlan): UnitPlan {
  const units = activeUnits(plan)
  const ids = new Set(units.map((u) => u.id))
  const skills = Object.fromEntries(
    Object.entries(plan.skills).map(([k, items]) => [k, items.map((i) => ({ ...i, unitIds: i.unitIds.filter((id) => ids.has(id)) }))]),
  ) as UnitPlan['skills']
  return { ...plan, units, skills }
}

export function PlanEditor() {
  const { id } = useParams()
  const { user, myPlans, catalog, saveDraft, submitPlan } = useStore()
  const navigate = useNavigate()
  const existing = myPlans.find((p) => p.id === id)
  const [plan, setPlan] = useState<UnitPlan>(() => existing ?? emptyPlan(user!))
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  // Submitting shows the plan page before the server confirms the save. If the person has
  // already moved on by then, don't pull them back.
  const open = useRef(false)
  useEffect(() => {
    open.current = true
    return () => {
      open.current = false
    }
  }, [])

  if (id && !existing) return <Navigate to="/faculty" replace />
  if (existing && !canFacultyEdit(existing)) {
    return <Navigate to={`/plans/${existing.id}`} replace />
  }

  const set = <K extends keyof UnitPlan>(key: K, value: UnitPlan[K]) => setPlan((p) => ({ ...p, [key]: value }))

  const setUnitsCount = (count: number | null) =>
    setPlan((p) => {
      const units = [...p.units]
      while (count && units.length < Math.min(count, MAX_UNITS)) units.push(emptyUnit())
      return { ...p, unitsCount: count, units }
    })

  const setUnit = (index: number, patch: Partial<Unit>) =>
    setPlan((p) => ({ ...p, units: p.units.map((u, i) => (i === index ? { ...u, ...patch } : u)) }))

  const setItems = (cat: SkillCategory, fn: (items: SkillItem[]) => SkillItem[]) =>
    setPlan((p) => ({ ...p, skills: { ...p.skills, [cat]: fn(p.skills[cat]) } }))

  const updateItem = (cat: SkillCategory, itemId: string, patch: Partial<SkillItem>) =>
    setItems(cat, (items) => items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)))

  /** Stays on the page, with the error banner in view, if saving fails. */
  const store = async (save: (plan: UnitPlan) => Promise<boolean>, next: string) => {
    setBusy(true)
    const saved = await save(normalise(plan))
    if (!open.current) return
    setBusy(false)
    if (saved) navigate(next)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = () => {
    const found = validatePlan(plan)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    void store(submitPlan, `/plans/${plan.id}`)
  }

  const units = activeUnits(plan).slice(0, MAX_UNITS)
  const programs = catalog.departments.find((d) => d.name === plan.department)?.programs ?? []
  const errorCount = Object.keys(errors).length

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">{existing ? 'Edit unit plan' : 'New unit plan'}</h1>
          <p className="muted small">{plan.facultyName} · {plan.facultyEmail}</p>
        </div>
        <Link to="/faculty" className="btn btn-ghost">Cancel</Link>
      </div>

      {existing?.status === 'reverted' && existing.reviewNote && (
        <p className="note note-warn"><strong>Changes requested:</strong> {existing.reviewNote}</p>
      )}
      {errorCount > 0 && (
        <p className="note note-error">
          {errorCount} field{errorCount === 1 ? ' needs' : 's need'} attention before this can be submitted.
        </p>
      )}

      <section className="panel">
        <h2 className="section-title">Classification</h2>
        <div className="grid-4">
          {([
            ['department', 'Department', catalog.departments.map((d) => d.name)],
            ['program', 'Program', programs],
            ['semester', 'Semester', catalog.semesters],
            ['level', 'Level', catalog.levels],
          ] as const).map(([key, label, options]) => (
            <Field
              key={key}
              label={label}
              error={errors[key]}
              hint={key === 'program' && !plan.department ? 'Choose a department first' : undefined}
            >
              <select
                value={plan[key]}
                disabled={key === 'program' && !plan.department}
                onChange={(e) =>
                  key === 'department'
                    ? setPlan((p) => ({ ...p, department: e.target.value, program: '' }))
                    : set(key, e.target.value)
                }
              >
                <option value="">Select…</option>
                {options.map((o) => <option key={o}>{o}</option>)}
                {/* Keep a value Education has since removed from the catalogue visible. */}
                {plan[key] && !options.includes(plan[key]) && (
                  <option value={plan[key]}>{plan[key]} (no longer listed)</option>
                )}
              </select>
            </Field>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="section-title">Course details</h2>
        <div className="grid-2">
          <Field label="Title" error={errors.title} hint={`${counter(plan.title, 20)} · 2–20 characters`}>
            <input value={plan.title} maxLength={20} onChange={(e) => set('title', e.target.value)} placeholder="Course title" />
          </Field>
          <Field label="Facilitator name" error={errors.facilitatorName} hint={`${counter(plan.facilitatorName, 50)} · 2–50 characters`}>
            <input value={plan.facilitatorName} maxLength={50} onChange={(e) => set('facilitatorName', e.target.value)} placeholder="Name" />
          </Field>
        </div>
        <Field label="Competencies" error={errors.competencies} hint={`${counter(plan.competencies, MAX_COMPETENCIES)} · What learners will be able to do`}>
          <textarea rows={2} value={plan.competencies} maxLength={MAX_COMPETENCIES} onChange={(e) => set('competencies', e.target.value)} />
        </Field>
        <div className="grid-4">
          <Field label="Credits" error={errors.credits}>
            <input inputMode="numeric" value={plan.credits ?? ''} onChange={(e) => set('credits', digits(e.target.value))} />
          </Field>
          <Field label="Total hours" error={errors.totalHours}>
            <input inputMode="numeric" value={plan.totalHours ?? ''} onChange={(e) => set('totalHours', digits(e.target.value))} />
          </Field>
          <Field label="Units" error={errors.unitsCount} hint={`Sets the number of unit cards (max ${MAX_UNITS})`}>
            <input inputMode="numeric" value={plan.unitsCount ?? ''} onChange={(e) => setUnitsCount(digits(e.target.value))} />
          </Field>
          <Field label="Hours practical held" error={errors.practicalHours}>
            <input inputMode="numeric" value={plan.practicalHours ?? ''} onChange={(e) => set('practicalHours', digits(e.target.value))} />
          </Field>
        </div>
      </section>

      <section className="panel">
        <h2 className="section-title">Units</h2>
        {units.length === 0 && <p className="muted">Set the number of units above to add unit cards.</p>}
        <div className="unit-grid">
          {units.map((unit, i) => {
            const p = `units.${i}`
            return (
              <article key={unit.id} className="unit-card editing">
                <span className="unit-pill" style={{ background: unitColor(i) }}>Unit {i + 1}</span>
                <Field label="Name of unit" error={errors[`${p}.name`]} hint={`${counter(unit.name, 50)} · 20–50 characters`}>
                  <input value={unit.name} maxLength={50} onChange={(e) => setUnit(i, { name: e.target.value })} />
                </Field>
                {unit.subUnits.map((sub, j) => (
                  <Field key={j} label={`Sub unit ${j + 1}`} error={errors[`${p}.subUnits.${j}`]} hint={`${counter(sub, 100)} · 20–100 characters`}>
                    <textarea
                      rows={2}
                      value={sub}
                      maxLength={100}
                      onChange={(e) => {
                        const subUnits = [...unit.subUnits] as Unit['subUnits']
                        subUnits[j] = e.target.value
                        setUnit(i, { subUnits })
                      }}
                    />
                  </Field>
                ))}
                {UNIT_DETAILS.map(({ key, label, max, rows, hint }) => (
                  <Field key={key} label={label} error={errors[`${p}.${key}`]} hint={`${counter(unit[key], max)} · ${hint}`}>
                    <textarea
                      rows={rows}
                      value={unit[key]}
                      maxLength={max}
                      onChange={(e) => setUnit(i, { [key]: e.target.value })}
                    />
                  </Field>
                ))}
              </article>
            )
          })}
        </div>
      </section>

      <section className="panel">
        <h2 className="section-title">Competencies &amp; skills framework</h2>
        <p className="muted small">
          Add items to each card and tap a unit to link it. Linked items take that unit&rsquo;s colour. Max 50 words per card.
        </p>
        <div className="skill-grid">
          {SKILL_CATEGORIES.map(({ key, label }) => {
            const items = plan.skills[key]
            const words = items.reduce((n, i) => n + wordCount(i.text), 0)
            const taken = new Set(items.map((i) => i.text))
            return (
              <article key={key} className={`skill-card editing ${errors[`skills.${key}`] ? 'has-error' : ''}`}>
                <h3 className="skill-head">
                  <SkillIcon category={key} /> {label}
                  <span className={`word-count ${words > 50 ? 'over' : ''}`}>{words}/50 words</span>
                </h3>
                <ul className="skill-list">
                  {items.map((item) => (
                    <li key={item.id} className="skill-item editing" style={linkedStyle(item, units)}>
                      {key === 'graduate' ? (
                        <select value={item.text} onChange={(e) => updateItem(key, item.id, { text: e.target.value })}>
                          <option value="">Select attribute…</option>
                          {GRADUATE_ATTRIBUTES.filter((a) => a === item.text || !taken.has(a)).map((a) => (
                            <option key={a}>{a}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          value={item.text}
                          placeholder="Describe the skill"
                          onChange={(e) => updateItem(key, item.id, { text: e.target.value })}
                        />
                      )}
                      <span className="link-row">
                        {units.map((u, i) => {
                          const on = item.unitIds.includes(u.id)
                          return (
                            <button
                              key={u.id}
                              type="button"
                              className={`link-toggle ${on ? 'on' : ''}`}
                              style={{ '--c': unitColor(i) } as CSSProperties}
                              aria-pressed={on}
                              title={`Link to Unit ${i + 1}`}
                              onClick={() =>
                                updateItem(key, item.id, {
                                  unitIds: on ? item.unitIds.filter((x) => x !== u.id) : [...item.unitIds, u.id],
                                })
                              }
                            >
                              U{i + 1}
                            </button>
                          )
                        })}
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Remove item"
                          onClick={() => setItems(key, (list) => list.filter((x) => x.id !== item.id))}
                        >
                          ×
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setItems(key, (list) => [...list, { id: newId(), text: '', unitIds: [] }])}
                >
                  + Add {key === 'graduate' ? 'attribute' : 'skill'}
                </button>
                {errors[`skills.${key}`] && <span className="field-error">{errors[`skills.${key}`]}</span>}
              </article>
            )
          })}
        </div>
      </section>

      <div className="action-bar">
        <Link to="/faculty" className="btn btn-ghost">Cancel</Link>
        <button className="btn" disabled={busy} onClick={() => void store(saveDraft, '/faculty')}>Save draft</button>
        <button className="btn btn-primary" disabled={busy} onClick={submit}>{busy ? 'Saving…' : 'Submit for review'}</button>
      </div>
    </>
  )
}
