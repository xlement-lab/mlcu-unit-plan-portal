import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { OverviewSheet, SkillsSheet } from '../components/PlanSheets'
import { StatusBadge } from '../components/StatusBadge'
import { STATUS_LABELS } from '../constants'
import { useStore } from '../store'
import { canFacultyEdit, formatDate } from '../utils'

export function PlanPage() {
  const { id } = useParams()
  const { user, plans, review: saveReview, setPublished } = useStore()
  const navigate = useNavigate()
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState<'overview' | 'skills' | 'history'>('overview')
  const plan = plans.find((p) => p.id === id)

  if (!plan || !user) return <Navigate to="/" replace />
  // Faculty see only their own plans; reviewers never see drafts.
  if (user.role === 'faculty' && plan.facultyId !== user.id) return <Navigate to="/faculty" replace />
  if (user.role !== 'faculty' && plan.status === 'draft') return <Navigate to={`/${user.role}`} replace />

  const back = `/${user.role}`
  const canReview = user.role === 'education' && (plan.status === 'submitted' || plan.status === 'accepted')
  // Education can withdraw an earlier acceptance; a reason is kept in the history.
  const reopening = plan.status === 'accepted'

  const review = async (status: 'accepted' | 'reverted' | 'submitted') => {
    if ((status === 'reverted' || reopening) && !note.trim()) {
      setNoteError(reopening ? 'Give a reason for withdrawing the acceptance.' : 'Explain what needs to change before sending it back.')
      return
    }
    if (reopening && plan.publishedAt && !confirm('This plan is published. Withdrawing acceptance will unpublish it. Continue?')) {
      return
    }
    setBusy(true)
    const saved = await saveReview(plan.id, status, note.trim() || undefined)
    setBusy(false)
    if (saved) navigate('/education')
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <div className="page-head">
        <div>
          <Link to={back} className="back-link">← Back</Link>
          <h1 className="page-title">
            {plan.title || 'Untitled'} <StatusBadge status={plan.status} published={!!plan.publishedAt} />
          </h1>
        </div>
        {user.role === 'faculty' && canFacultyEdit(plan) && (
          <Link to={`/faculty/plans/${plan.id}/edit`} className="btn btn-primary">Edit plan</Link>
        )}
      </div>

      <dl className="panel meta-grid">
        <div><dt>Faculty</dt><dd>{plan.facultyName}</dd></div>
        <div><dt>Email</dt><dd>{plan.facultyEmail}</dd></div>
        <div><dt>Date of entry</dt><dd>{formatDate(plan.createdAt)}</dd></div>
        <div><dt>Last updated</dt><dd>{formatDate(plan.updatedAt)}</dd></div>
        <div><dt>Submitted</dt><dd>{formatDate(plan.submittedAt)}</dd></div>
        <div><dt>Reviewed</dt><dd>{formatDate(plan.reviewedAt)}</dd></div>
      </dl>

      {plan.reviewNote && plan.status !== 'submitted' && (
        <p className={`note ${plan.status === 'accepted' ? 'note-ok' : 'note-warn'}`}>
          <strong>Reviewer note:</strong> {plan.reviewNote}
        </p>
      )}

      {plan.status === 'accepted' && (user.role === 'education' || plan.publishedAt) && (
        <section className="panel publish-box">
          <div>
            <h2 className="section-title">Publishing</h2>
            <p className="muted small">
              {plan.publishedAt ? (
                <>
                  Published {formatDate(plan.publishedAt)}. Anyone signed in with a university email can see it under {plan.department} › {plan.program} ›
                  Semester {plan.semester}. <Link to={`/view/${plan.id}`}>Open published page</Link>
                </>
              ) : (
                'Not published. Publishing shows it to anyone signed in with a university email.'
              )}
            </p>
          </div>
          {user.role === 'education' && (
            <button
              className={`btn ${plan.publishedAt ? 'btn-ghost' : 'btn-primary'}`}
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                await setPublished(plan.id, !plan.publishedAt)
                setBusy(false)
              }}
            >
              {plan.publishedAt ? 'Unpublish' : 'Publish'}
            </button>
          )}
        </section>
      )}

      <div className="tabs" role="tablist">
        {(['overview', 'skills', 'history'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>
            {t === 'overview' ? 'Unit plan' : t === 'skills' ? 'Competencies & skills' : 'History'}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewSheet plan={plan} />}
      {tab === 'skills' && <SkillsSheet plan={plan} />}
      {tab === 'history' && (
        <ol className="panel timeline">
          {[...plan.history].reverse().map((h, i) => (
            <li key={i}>
              <strong>{STATUS_LABELS[h.status]}</strong> · {h.by} · {formatDate(h.at)}
              {h.note && <p className="muted small">{h.note}</p>}
            </li>
          ))}
        </ol>
      )}

      {canReview && (
        <section className="panel review-box">
          <h2 className="section-title">{reopening ? 'Withdraw acceptance' : 'Review decision'}</h2>
          {reopening && (
            <p className="muted small">
              Send the plan back to the faculty for changes, or return it to the review queue to decide again.
              {plan.publishedAt && ' It will also be unpublished.'}
            </p>
          )}
          <label className={`field ${noteError ? 'has-error' : ''}`}>
            <span className="field-label">
              {reopening ? 'Reason (required, shown to the faculty)' : 'Comments for the faculty (required when sending back)'}
            </span>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => {
                setNote(e.target.value)
                setNoteError('')
              }}
              placeholder="e.g. Link each digital skill to at least one unit."
            />
            {noteError && <span className="field-error">{noteError}</span>}
          </label>
          <div className="action-row">
            <button className="btn btn-warn" disabled={busy} onClick={() => review('reverted')}>Revert for changes</button>
            {reopening ? (
              <button className="btn" disabled={busy} onClick={() => review('submitted')}>Move back to review queue</button>
            ) : (
              <button className="btn btn-primary" disabled={busy} onClick={() => review('accepted')}>Accept</button>
            )}
          </div>
        </section>
      )}
    </>
  )
}
