import { Link } from 'react-router-dom'
import { useStore } from '../store'
import type { UnitPlan } from '../types'
import { formatDate } from '../utils'
import { StatusBadge } from './StatusBadge'

export function PlansTable({
  plans,
  actionLabel = 'View',
  hideFaculty = false,
}: {
  plans: UnitPlan[]
  actionLabel?: string
  hideFaculty?: boolean
}) {
  const { user } = useStore()
  if (plans.length === 0) return <div className="panel empty">Nothing here.</div>
  return (
    <div className="panel table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            {!hideFaculty && <th>Faculty</th>}
            <th>Department / Program</th>
            <th>Sem · Level</th>
            <th>Submitted</th>
            <th>Status</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {plans.map((p) => (
            <tr key={p.id}>
              <td><Link to={`/plans/${p.id}`}>{p.title}</Link></td>
              {!hideFaculty && (
                <td>
                  {p.facultyName}{p.facultyId === user?.id && <span className="muted small"> (you)</span>}
                  <div className="muted small">{p.facultyEmail}</div>
                </td>
              )}
              <td>{p.department}<div className="muted small">{p.program}</div></td>
              <td>{p.semester} · {p.level}</td>
              <td>{formatDate(p.submittedAt)}</td>
              <td><span className="badges"><StatusBadge status={p.status} published={!!p.publishedAt} /></span></td>
              <td><Link to={`/plans/${p.id}`} className="btn btn-sm">{actionLabel}</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
