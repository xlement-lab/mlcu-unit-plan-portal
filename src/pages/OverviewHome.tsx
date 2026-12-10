import { useState } from 'react'
import { PlansTable } from '../components/PlansTable'
import { STATUS_LABELS } from '../constants'
import { useStore } from '../store'
import type { PlanStatus } from '../types'

const STATUSES: PlanStatus[] = ['submitted', 'reverted', 'accepted']

export function OverviewHome() {
  const { submittedPlans: plans, catalog } = useStore()
  const [status, setStatus] = useState<PlanStatus | ''>('')
  const [department, setDepartment] = useState('')
  const [query, setQuery] = useState('')

  // Drafts are private to faculty until submitted.
  const visible = plans.filter((p) => p.status !== 'draft')
  const shown = visible
    .filter((p) => !status || p.status === status)
    .filter((p) => !department || p.department === department)
    .filter((p) => !query || `${p.title} ${p.facultyName}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''))

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Unit plan submissions</h1>
          <p className="muted">Read-only overview of every submitted unit plan.</p>
        </div>
      </div>

      <div className="stat-tiles">
        <button className={`stat-tile ${status === '' ? 'on' : ''}`} onClick={() => setStatus('')}>
          <span className="stat-num">{visible.length}</span>
          <span className="muted small">All submissions</span>
        </button>
        {STATUSES.map((s) => (
          <button key={s} className={`stat-tile tile-${s} ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>
            <span className="stat-num">{visible.filter((p) => p.status === s).length}</span>
            <span className="muted small">{STATUS_LABELS[s]}</span>
          </button>
        ))}
      </div>

      <div className="filters">
        <input type="search" placeholder="Search title or faculty" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All departments</option>
          {catalog.departments.map((d) => <option key={d.id}>{d.name}</option>)}
        </select>
      </div>

      <PlansTable plans={shown} />
    </>
  )
}
