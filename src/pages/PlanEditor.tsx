import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { WefSkillPicker } from '../components/WefSkills'
import { FRAMEWORK_TEXT, MAX_COMPETENCIES, MAX_UNITS, NHEQF_LEVELS, UNIT_DETAILS, UNIT_SKILLS_AFTER, WEF_LEVELS } from '../constants'
import { emptyPlan, emptyUnit } from '../planDefaults'
import { useStore } from '../store'
import type { Framework, Unit, UnitPlan } from '../types'
import { activeUnits, canFacultyEdit, unitColor } from '../utils'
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
const digits = (raw: string, max = 2) => {
  const d = raw.replace(/\D/g, '').slice(0, max)
  return d === '' ? null : Number(d)
}

/** Drop units beyond the "Units" count. */
function normalise(plan: UnitPlan): UnitPlan {
  return { ...plan, units: activeUnits(plan) }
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

  const setFramework = (patch: Partial<Framework>) => setPlan((p) => ({ ...p, framework: { ...p.framework, ...patch } }))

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
        <div className="grid-4">
          <Field label="Title" error={errors.title} hint={`${counter(plan.title, 20)} · 2–20 characters`}>
            <input value={plan.title} maxLength={20} onChange={(e) => set('title', e.target.value)} placeholder="Course title" />
          </Field>
          <Field label="Facilitator name" error={errors.facilitatorName} hint={`${counter(plan.facilitatorName, 50)} · 2–50 characters`}>
            <input value={plan.facilitatorName} maxLength={50} onChange={(e) => set('facilitatorName', e.target.value)} placeholder="Name" />
          </Field>
          <Field label="Credits" error={errors.credits}>
            <input inputMode="numeric" value={plan.credits ?? ''} onChange={(e) => set('credits', digits(e.target.value))} />
          </Field>
          <Field label="Total hours" error={errors.totalHours}>
            <input inputMode="numeric" value={plan.totalHours ?? ''} onChange={(e) => set('totalHours', digits(e.target.value, 3))} />
          </Field>
        </div>
      </section>

      <section className="panel">
        <h2 className="section-title">Units</h2>
        {units.length === 0 && <p className="muted">Add a unit to start.</p>}
        <div className="unit-grid">
          {units.map((unit, i) => {
            const p = `units.${i}`
            return (
              <article key={unit.id} className="unit-card editing">
                <span className="unit-pill" style={{ background: unitColor(i) }}>Unit {i + 1}</span>
                <Field label="Name of unit" error={errors[`${p}.name`]} hint={`${counter(unit.name, 50)} · 20–50 characters`}>
                  <input value={unit.name} maxLength={50} onChange={(e) => setUnit(i, { name: e.target.value })} />
                </Field>
                <Field label="Credits" error={errors[`${p}.credits`]}>
                  <input inputMode="numeric" value={unit.credits ?? ''} onChange={(e) => setUnit(i, { credits: digits(e.target.value) })} />
                </Field>
                <div className="pair">
                  <Field label="Total hours" error={errors[`${p}.totalHours`]}>
                    <input inputMode="numeric" value={unit.totalHours ?? ''} onChange={(e) => setUnit(i, { totalHours: digits(e.target.value) })} />
                  </Field>
                  <Field label="Theory hours" error={errors[`${p}.theoryHours`]}>
                    <input inputMode="numeric" value={unit.theoryHours ?? ''} onChange={(e) => setUnit(i, { theoryHours: digits(e.target.value) })} />
                  </Field>
                </div>
                {UNIT_DETAILS.map(({ key, label, max, rows, hint }) => (
                  <Fragment key={key}>
                    <Field label={label} error={errors[`${p}.${key}`]} hint={hint ? `${counter(unit[key], max)} · ${hint}` : `${counter(unit[key], max)} characters`}>
                      <textarea
                        rows={rows}
                        value={unit[key]}
                        maxLength={max}
                        onChange={(e) => setUnit(i, { [key]: e.target.value })}
                      />
                    </Field>
                    {key === UNIT_SKILLS_AFTER && (
                      // A div, not Field's <label>: a label would send clicks to the first chip's remove button.
                      <div className={`field ${errors[`${p}.skills`] ? 'has-error' : ''}`}>
                        <span className="field-label">Skills</span>
                        <WefSkillPicker value={unit.skills} onChange={(skills) => setUnit(i, { skills })} />
                        {errors[`${p}.skills`] ? (
                          <span className="field-error">{errors[`${p}.skills`]}</span>
                        ) : (
                          <span className="field-hint">From the WEF domains and skills</span>
                        )}
                      </div>
                    )}
                  </Fragment>
                ))}
              </article>
            )
          })}
        </div>
        <div className="unit-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={units.length >= MAX_UNITS}
            onClick={() => setUnitsCount(units.length + 1)}
          >
            + Add unit
          </button>
          {units.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setUnitsCount(units.length - 1)}>
              Remove last unit
            </button>
          )}
          <span className="muted small">{units.length} of {MAX_UNITS} units</span>
        </div>
        {errors.unitsCount && <p className="field-error">{errors.unitsCount}</p>}
      </section>

      <section className="panel">
        <h2 className="section-title">Competencies &amp; skills framework</h2>
        <Field label="Competencies" error={errors.competencies} hint={`${counter(plan.competencies, MAX_COMPETENCIES)} · What learners will be able to do`}>
          <textarea rows={2} value={plan.competencies} maxLength={MAX_COMPETENCIES} onChange={(e) => set('competencies', e.target.value)} />
        </Field>
        {/* A div, not Field's <label>: a label would send clicks to the first chip's remove button. */}
        <div className={`field ${errors['framework.skills'] ? 'has-error' : ''}`}>
          <span className="field-label">Skills</span>
          <WefSkillPicker value={plan.framework.skills} onChange={(skills) => setFramework({ skills })} />
          {errors['framework.skills'] ? (
            <span className="field-error">{errors['framework.skills']}</span>
          ) : (
            <span className="field-hint">From the WEF domains and skills</span>
          )}
        </div>
        <div className="pair">
          <Field label="WEF level" error={errors['framework.wefLevel']}>
            <select value={plan.framework.wefLevel} onChange={(e) => setFramework({ wefLevel: e.target.value as Framework['wefLevel'] })}>
              <option value="">Select…</option>
              {WEF_LEVELS.map(({ key, label }) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="NHEQF level" error={errors['framework.nheqfLevel']}>
            <select value={plan.framework.nheqfLevel} onChange={(e) => setFramework({ nheqfLevel: e.target.value })}>
              <option value="">Select…</option>
              {NHEQF_LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </Field>
        </div>
        {FRAMEWORK_TEXT.map(({ key, label, max, hint }) => (
          <Field key={key} label={label} error={errors[`framework.${key}`]} hint={hint ? `${counter(plan.framework[key], max)} · ${hint}` : `${counter(plan.framework[key], max)} characters`}>
            <textarea rows={3} value={plan.framework[key]} maxLength={max} onChange={(e) => setFramework({ [key]: e.target.value })} />
          </Field>
        ))}
      </section>

      <div className="action-bar">
        <Link to="/faculty" className="btn btn-ghost">Cancel</Link>
        <button className="btn" disabled={busy} onClick={() => void store(saveDraft, '/faculty')}>Save draft</button>
        <button className="btn btn-primary" disabled={busy} onClick={submit}>{busy ? 'Saving…' : 'Submit for review'}</button>
      </div>
    </>
  )
}
