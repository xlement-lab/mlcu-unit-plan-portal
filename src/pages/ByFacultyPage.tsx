import { useState } from 'react'
import { PlansTable } from '../components/PlansTable'
import { Loading } from '../components/Status'
import { STATUS_LABELS } from '../constants'
import { useStore } from '../store'
import type { PlanStatus, UnitPlan } from '../types'
import { useStaff } from '../useCollection'

const SHOWN: PlanStatus[] = ['submitted', 'reverted', 'accepted']

interface FacultyGroup {
  id: string
  name: string
  email: string
  plans: UnitPlan[]
}

export function ByFacultyPage() {
  const { submittedPlans: plans } = useStore()
  const { items: staff, loading, failed } = useStaff()
  const [query, setQuery] = useState('')
  const [expandAll, setExpandAll] = useState(false)

  if (loading) return <Loading />

  // Every faculty account, plus anyone else who has written a plan.
  const groups = new Map<string, FacultyGroup>()
  for (const u of staff.filter((u) => u.role === 'faculty')) {
    groups.set(u.email, { id: u.email, name: u.name, email: u.email, plans: [] })
  }
  for (const p of plans) {
    if (!groups.has(p.facultyId)) groups.set(p.facultyId, { id: p.facultyId, name: p.facultyName, email: p.facultyEmail, plans: [] })
    groups.get(p.facultyId)!.plans.push(p)
  }

  const q = query.trim().toLowerCase()
  const list = [...groups.values()]
    .filter((g) => !q || `${g.name} ${g.email}`.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Unit plans by faculty</h1>
          <p className="muted">
            {list.length} faculty member{list.length === 1 ? '' : 's'}. Only submitted unit plans are shown.
          </p>
        </div>
        <button className="btn btn-sm" onClick={() => setExpandAll((v) => !v)}>
          {expandAll ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      {failed && <p className="note note-error" role="alert">Could not load the staff list, so faculty without submissions are missing.</p>}

      <div className="filters">
        <input type="search" placeholder="Search faculty name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {list.length === 0 && <div className="panel empty">No faculty match “{query}”.</div>}

      {list.map((g) => {
        const visible = g.plans
          .filter((p) => p.status !== 'draft')
          .sort((a, b) => (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''))
        return (
          // Keyed on expandAll so the toggle re-applies the open state.
          <details key={`${g.id}-${expandAll}`} className="panel faculty-group" open={expandAll || !!q}>
            <summary>
              <span className="faculty-id">
                <strong>{g.name}</strong>
                <span className="muted small">{g.email}</span>
              </span>
              <span className="badges">
                {SHOWN.map((s) => {
                  const n = visible.filter((p) => p.status === s).length
                  return n > 0 ? (
                    <span key={s} className={`status status-${s}`}>{n} {STATUS_LABELS[s].toLowerCase()}</span>
                  ) : null
                })}
                {visible.length === 0 && <span className="muted small">No submissions yet</span>}
              </span>
            </summary>
            {visible.length > 0 ? (
              <PlansTable plans={visible} hideFaculty />
            ) : (
              <p className="muted small">Nothing submitted yet.</p>
            )}
          </details>
        )
      })}
    </>
  )
}
