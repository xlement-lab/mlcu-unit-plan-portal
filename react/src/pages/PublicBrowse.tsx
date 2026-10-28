import { useState } from 'react'
import { Link, Navigate, Outlet, useParams } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { Decor } from '../components/Decor'
import { OverviewSheet, SkillsSheet } from '../components/PlanSheets'
import { useStore } from '../store'
import type { UnitPlan } from '../types'
import { formatDate } from '../utils'

const enc = encodeURIComponent

function usePublished() {
  const { plans, catalog } = useStore()
  return { published: plans.filter((p) => p.status === 'accepted' && p.publishedAt), catalog }
}

function countBy(plans: UnitPlan[], key: 'department' | 'program') {
  const counts = new Map<string, number>()
  for (const p of plans) counts.set(p[key], (counts.get(p[key]) ?? 0) + 1)
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))
}

function Crumbs({ dept, program, title }: { dept?: string; program?: string; title?: string }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/browse">All departments</Link>
      {dept && <>› {program || title ? <Link to={`/browse/${enc(dept)}`}>{dept}</Link> : <span>{dept}</span>}</>}
      {dept && program && <>› {title ? <Link to={`/browse/${enc(dept)}/${enc(program)}`}>{program}</Link> : <span>{program}</span>}</>}
      {title && <>› <span>{title}</span></>}
    </nav>
  )
}

function PlanCard({ plan }: { plan: UnitPlan }) {
  return (
    <Link to={`/view/${plan.id}`} className="pub-card">
      <strong className="pub-title">{plan.title}</strong>
      <span className="muted small">{plan.facilitatorName}</span>
      <span className="pub-facts">
        <span>Level {plan.level}</span>
        <span>{plan.credits} credits</span>
        <span>{plan.unitsCount} units</span>
      </span>
    </Link>
  )
}

export function PublicLayout() {
  const { user } = useStore()
  return (
    <div className="app">
      <Decor />
      <header className="topbar">
        <Brand to="/browse" />
        <nav className="nav">
          <Link to="/browse">Browse unit plans</Link>
        </nav>
        <Link to={user ? `/${user.role}` : '/'} className="btn btn-sm">{user ? 'Back to dashboard' : 'Staff sign in'}</Link>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}

export function BrowseHome() {
  const { published } = usePublished()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const hits = q
    ? published.filter((p) =>
        [p.title, p.facilitatorName, p.department, p.program].some((v) => v.toLowerCase().includes(q)),
      )
    : []

  return (
    <>
      <div className="pub-hero">
        <h1 className="sheet-title">Unit plans</h1>
        <p className="sheet-sub">Published unit plans, organised by department and program.</p>
        <input
          type="search"
          className="pub-search"
          placeholder="Search by title, facilitator, department or program"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {q ? (
        <>
          <p className="muted">{hits.length} result{hits.length === 1 ? '' : 's'}</p>
          <div className="pub-grid">
            {hits.map((p) => (
              <div key={p.id}>
                <p className="muted small">{p.department} › {p.program} › Semester {p.semester}</p>
                <PlanCard plan={p} />
              </div>
            ))}
          </div>
        </>
      ) : published.length === 0 ? (
        <div className="panel empty">No unit plans have been published yet.</div>
      ) : (
        <div className="pub-grid">
          {countBy(published, 'department').map(([dept, n]) => (
            <Link key={dept} to={`/browse/${enc(dept)}`} className="pub-card folder">
              <strong className="pub-title">{dept}</strong>
              <span className="muted small">
                {countBy(published.filter((p) => p.department === dept), 'program').length} programs · {n} unit plan{n === 1 ? '' : 's'}
              </span>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}

export function BrowseDepartment() {
  const { dept = '' } = useParams()
  const { published } = usePublished()
  const inDept = published.filter((p) => p.department === dept)
  if (inDept.length === 0) return <Navigate to="/browse" replace />

  return (
    <>
      <Crumbs dept={dept} />
      <h1 className="page-title">{dept}</h1>
      <p className="muted">Choose a program.</p>
      <div className="pub-grid">
        {countBy(inDept, 'program').map(([program, n]) => (
          <Link key={program} to={`/browse/${enc(dept)}/${enc(program)}`} className="pub-card folder">
            <strong className="pub-title">{program}</strong>
            <span className="muted small">{n} unit plan{n === 1 ? '' : 's'}</span>
          </Link>
        ))}
      </div>
    </>
  )
}

export function BrowseProgram() {
  const { dept = '', program = '' } = useParams()
  const { published, catalog } = usePublished()
  const inProgram = published.filter((p) => p.department === dept && p.program === program)
  if (inProgram.length === 0) return <Navigate to={`/browse/${enc(dept)}`} replace />

  // Semesters in catalogue order; anything no longer listed goes last.
  const order = (s: string) => {
    const i = catalog.semesters.indexOf(s)
    return i === -1 ? Number.MAX_SAFE_INTEGER : i
  }
  const semesters = [...new Set(inProgram.map((p) => p.semester))].sort((a, b) => order(a) - order(b))

  return (
    <>
      <Crumbs dept={dept} program={program} />
      <h1 className="page-title">{program}</h1>
      <p className="muted">{dept}</p>
      {semesters.map((sem) => (
        <section key={sem} className="sem-group">
          <h2 className="section-title">Semester {sem}</h2>
          <div className="pub-grid">
            {inProgram
              .filter((p) => p.semester === sem)
              .sort((a, b) => a.title.localeCompare(b.title))
              .map((p) => <PlanCard key={p.id} plan={p} />)}
          </div>
        </section>
      ))}
    </>
  )
}

export function PublicPlan() {
  const { id } = useParams()
  const { published } = usePublished()
  const [tab, setTab] = useState<'overview' | 'skills'>('overview')
  const plan = published.find((p) => p.id === id)
  if (!plan) return <Navigate to="/browse" replace />

  return (
    <>
      <Crumbs dept={plan.department} program={plan.program} title={plan.title} />
      <p className="muted small">Published {formatDate(plan.publishedAt)}</p>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'overview'} className={`tab ${tab === 'overview' ? 'on' : ''}`} onClick={() => setTab('overview')}>
          Unit plan
        </button>
        <button role="tab" aria-selected={tab === 'skills'} className={`tab ${tab === 'skills' ? 'on' : ''}`} onClick={() => setTab('skills')}>
          Competencies &amp; skills
        </button>
      </div>
      {tab === 'overview' ? <OverviewSheet plan={plan} /> : <SkillsSheet plan={plan} />}
    </>
  )
}
