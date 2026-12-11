import { deleteDoc, doc, setDoc } from 'firebase/firestore'
import { useState, type ReactNode } from 'react'
import { Pager } from '../components/Pager'
import { Loading } from '../components/Status'
import { ROLE_LABELS } from '../constants'
import { db } from '../firebase'
import { useStore } from '../store'
import type { AssignableRole, SignIn, StaffMember } from '../types'
import { SIGN_INS_STEP, useRecentSignIns, useStaff } from '../useCollection'
import { formatDate } from '../utils'

const PAGE_SIZE = 10

// Portal Admin is left out on purpose: it is only set in the Firebase console.
const ROLES: AssignableRole[] = ['faculty', 'education', 'overview']

function RoleOptions() {
  return ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)
}

function RoleSelect({ value, disabled, label, onChange }: { value: AssignableRole; disabled?: boolean; label: string; onChange: (r: AssignableRole) => void }) {
  return (
    <select value={value} disabled={disabled} aria-label={label} onChange={(e) => onChange(e.target.value as AssignableRole)}>
      <RoleOptions />
    </select>
  )
}

/** One column of the page: a searchable list, a page at a time. */
function PeopleList<T extends { name: string; email: string }>({
  title,
  note,
  people,
  empty,
  filter,
  footer,
  children,
}: {
  title: string
  note: string
  people: T[]
  empty: string
  /** An extra control shown beside the search box. */
  filter?: ReactNode
  /** Shown under the list. */
  footer?: ReactNode
  /** Renders the details and controls on the right of a person's row. */
  children: (person: T) => ReactNode
}) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)

  const q = search.trim().toLowerCase()
  const shown = people.filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(q))
  // The list can shrink while someone is on its last page.
  const current = Math.min(page, Math.max(0, Math.ceil(shown.length / PAGE_SIZE) - 1))

  return (
    <section className="panel people" aria-label={title}>
      <h2 className="section-title">{title} <span className="count">{people.length}</span></h2>
      <p className="muted small people-note">{note}</p>
      <div className="filters">
        <input
          type="search"
          placeholder="Search name or email"
          aria-label={`Search ${title}`}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(0)
          }}
        />
        {filter}
      </div>
      {shown.length === 0 ? (
        <p className="muted people-empty">{q ? 'No match.' : empty}</p>
      ) : (
        <ul className="people-rows">
          {shown.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE).map((p) => (
            <li key={p.email}>
              <div className="person">
                <strong>{p.name}</strong>
                <span className="muted small">{p.email}</span>
              </div>
              <div className="person-actions">{children(p)}</div>
            </li>
          ))}
        </ul>
      )}
      <Pager page={current} pageSize={PAGE_SIZE} total={shown.length} onChange={setPage} />
      {footer}
    </section>
  )
}

export function StaffPage() {
  const { user } = useStore()
  const { items, loading, failed } = useStaff()
  const [signInCount, setSignInCount] = useState(SIGN_INS_STEP)
  const signIns = useRecentSignIns(signInCount)
  const [roleFilter, setRoleFilter] = useState<AssignableRole | ''>('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const attempt = async (write: () => Promise<void>) => {
    setError('')
    setBusy(true)
    try {
      await write()
      return true
    } catch (e) {
      console.error(e)
      setError('Your change was not saved. Check your connection and try again.')
      return false
    } finally {
      setBusy(false)
    }
  }

  const put = (s: StaffMember) => attempt(() => setDoc(doc(db, 'staff', s.email), { name: s.name, role: s.role }))

  const giveRole = (p: SignIn, newRole: AssignableRole) => {
    if (!confirm(`Give ${p.name} (${p.email}) the ${ROLE_LABELS[newRole]} role?`)) return
    // Their sign-in record stays, hidden while they are staff, so removing the role lists them again.
    void put({ email: p.email, name: p.name, role: newRole })
  }

  const removeRole = (s: StaffMember) => {
    if (!confirm(`Remove the role from ${s.name} (${s.email})? They will only be able to browse published plans. Their own unit plans are kept.`)) return
    void attempt(() => deleteDoc(doc(db, 'staff', s.email)))
  }

  if (loading) return <Loading />

  const onStaff = new Set(items.map((s) => s.email))
  const waiting = signIns.items.filter((p) => !onStaff.has(p.email))
  const staff = items
    .filter((s) => !roleFilter || s.role === roleFilter)
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Staff</h1>
          <p className="muted">Who can use Faculty login, and what they can do. Every role can also write unit plans. Everyone else with a university account can only browse.</p>
          <p className="muted">To add someone, ask them to sign in once. They then appear on the right, where you choose their role.</p>
        </div>
      </div>
      {(error || failed) && <p className="note note-error" role="alert">{error || 'Could not load the staff list. Refresh to try again.'}</p>}

      <div className="people-columns">
        <PeopleList
          key={roleFilter}
          title="Staff"
          note="People with a role."
          people={staff}
          empty={roleFilter ? 'Nobody has this role.' : 'No staff yet.'}
          filter={
            <select value={roleFilter} aria-label="Filter by role" onChange={(e) => setRoleFilter(e.target.value as AssignableRole | '')}>
              <option value="">All roles</option>
              <RoleOptions />
            </select>
          }
        >
          {(s) =>
            s.email === user?.email ? (
              <span className="muted small">{ROLE_LABELS[s.role]} (you)</span>
            ) : s.role === 'admin' ? (
              <span className="muted small">{ROLE_LABELS.admin}</span>
            ) : (
              <>
                <RoleSelect value={s.role} label={`Role for ${s.name}`} disabled={busy} onChange={(r) => void put({ ...s, role: r })} />
                <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => removeRole(s)}>Remove role</button>
              </>
            )
          }
        </PeopleList>

        <PeopleList
          title="Signed in, no role"
          note="People who can only browse, including students. Most recent first."
          people={waiting}
          empty={
            signIns.failed
              ? 'Could not load this list. Refresh to try again.'
              : signIns.loading
                ? 'Loading…'
                : 'Nobody yet. People appear here after they sign in.'
          }
          footer={
            signIns.items.length >= signInCount && (
              <button className="btn btn-sm load-older" onClick={() => setSignInCount((n) => n + SIGN_INS_STEP)}>Load older sign-ins</button>
            )
          }
        >
          {(p) => (
            <>
              <span className="muted small">{formatDate(p.lastSignIn?.toDate().toISOString())}</span>
              <select value="" disabled={busy} aria-label={`Give ${p.name} a role`} onChange={(e) => giveRole(p, e.target.value as AssignableRole)}>
                <option value="">Choose role…</option>
                <RoleOptions />
              </select>
            </>
          )}
        </PeopleList>
      </div>
    </>
  )
}
