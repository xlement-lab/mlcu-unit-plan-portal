import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { useStore } from '../store'
import { canFacultyEdit, formatDate } from '../utils'

export function FacultyHome() {
  const { user, plans, deletePlan } = useStore()
  const mine = plans
    .filter((p) => p.facultyId === user?.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">My unit plans</h1>
          <p className="muted">{mine.length} plan{mine.length === 1 ? '' : 's'}</p>
        </div>
        <Link to="/faculty/new" className="btn btn-primary">+ New unit plan</Link>
      </div>

      {mine.length === 0 && <div className="panel empty">No unit plans yet. Create your first one.</div>}

      <div className="plan-list">
        {mine.map((p) => (
          <article key={p.id} className="panel plan-row">
            <div className="plan-row-main">
              <div className="plan-row-title">
                <Link to={`/plans/${p.id}`}>{p.title || 'Untitled'}</Link>
                <StatusBadge status={p.status} published={!!p.publishedAt} />
              </div>
              <p className="muted small">
                {[p.department, p.program, p.semester && `Sem ${p.semester}`, p.level && `Level ${p.level}`].filter(Boolean).join(' · ') || 'No classification yet'}
              </p>
              <p className="muted small">
                Entered {formatDate(p.createdAt)} · Updated {formatDate(p.updatedAt)}
                {p.submittedAt && <> · Submitted {formatDate(p.submittedAt)}</>}
              </p>
              {p.status === 'reverted' && p.reviewNote && (
                <p className="note note-warn"><strong>Reviewer:</strong> {p.reviewNote}</p>
              )}
            </div>
            <div className="plan-row-actions">
              <Link to={`/plans/${p.id}`} className="btn btn-ghost btn-sm">View</Link>
              {canFacultyEdit(p) && (
                <>
                  <Link to={`/faculty/plans/${p.id}/edit`} className="btn btn-sm">Edit</Link>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      if (confirm(`Delete "${p.title || 'Untitled'}"?`)) void deletePlan(p.id)
                    }}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
