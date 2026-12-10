import { deleteDoc, doc, setDoc } from 'firebase/firestore'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Pager } from '../components/Pager'
import { Loading } from '../components/Status'
import { UNIVERSITY_DOMAIN } from '../constants'
import { db } from '../firebase'
import { useStore } from '../store'
import type { SignIn, StaffMember, StaffRole } from '../types'
import { RECENT_SIGN_INS, useRecentSignIns, useStaff } from '../useCollection'
import { formatDate } from '../utils'

const PAGE_SIZE = 10

const ROLES: { value: StaffRole; label: string }[] = [
  { value: 'faculty', label: 'Faculty' },
  { value: 'education', label: 'Education' },
  { value: 'overview', label: 'Overview' },
]

function RoleSelect({ value, disabled, label, onChange }: { value: StaffRole; disabled?: boolean; label: string; onChange: (r: StaffRole) => void }) {
  return (
    <select value={value} disabled={disabled} aria-label={label} onChange={(e) => onChange(e.target.value as StaffRole)}>
      {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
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
  children,
}: {
  title: string
  note: string
  people: T[]
  empty: string
  /** An extra control shown beside the search box. */
  filter?: ReactNode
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
    </section>
  )
}

export function StaffPage() {
  const { user } = useStore()
  const { items, loading, failed } = useStaff()
  const signIns = useRecentSignIns()
  const [roleFilter, setRoleFilter] = useState<StaffRole | ''>('')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<StaffRole>('faculty')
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

  const giveRole = (p: SignIn, newRole: StaffRole) => {
    const label = ROLES.find((r) => r.value === newRole)!.label
    if (!confirm(`Give ${p.name} (${p.email}) the ${label} role?`)) return
    // Their sign-in record stays, hidden while they are staff, so removing the role lists them again.
    void put({ email: p.email, name: p.name, role: newRole })
  }

  const removeRole = (s: StaffMember) => {
    if (!confirm(`Remove the role from ${s.name} (${s.email})? They will only be able to browse published plans. Their own unit plans are kept.`)) return
    void attempt(() => deleteDoc(doc(db, 'staff', s.email)))
  }

  const add = async (e: FormEvent) => {
    e.preventDefault()
    const id = email.trim().toLowerCase()
    if (!name.trim()) return setError('Enter a name.')
    if (items.some((s) => s.email === id)) return setError(`${id} is already on the list.`)
    if (!id.endsWith(`@${UNIVERSITY_DOMAIN}`) && !confirm(`${id} is not a university address. Give it staff access anyway?`)) return
    if (await put({ email: id, name: name.trim(), role })) {
      setName('')
      setEmail('')
      setAdding(false)
    }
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
        </div>
        <button className="btn btn-primary" aria-expanded={adding} onClick={() => setAdding((v) => !v)}>
          {adding ? 'Close' : '+ Add by email'}
        </button>
      </div>
      {(error || failed) && <p className="note note-error" role="alert">{error || 'Could not load the staff list. Refresh to try again.'}</p>}

      {adding && (
        <form className="panel staff-add" onSubmit={add}>
          <label className="field">
            <span className="field-label">Name</span>
            <input required autoFocus maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">Google account email</span>
            <input type="email" required value={email} placeholder={`name@${UNIVERSITY_DOMAIN}`} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <div className="field">
            <span className="field-label">Role</span>
            <RoleSelect value={role} label="Role" onChange={setRole} />
          </div>
          <button className="btn btn-primary" disabled={busy || failed}>Add</button>
        </form>
      )}

      <div className="people-columns">
        <PeopleList
          key={roleFilter}
          title="Staff"
          note="People with a role."
          people={staff}
          empty={roleFilter ? 'Nobody has this role.' : 'No staff yet.'}
          filter={
            <select value={roleFilter} aria-label="Filter by role" onChange={(e) => setRoleFilter(e.target.value as StaffRole | '')}>
              <option value="">All roles</option>
              {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          }
        >
          {(s) =>
            s.email === user?.email ? (
              <span className="muted small">{ROLES.find((r) => r.value === s.role)?.label} (you)</span>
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
          note={`The last ${RECENT_SIGN_INS} people who can only browse, including students.`}
          people={waiting}
          empty={
            signIns.failed
              ? 'Could not load this list. You can still add people by email.'
              : signIns.loading
                ? 'Loading…'
                : 'Nobody yet. People appear here after they sign in.'
          }
        >
          {(p) => (
            <>
              <span className="muted small">{formatDate(p.lastSignIn?.toDate().toISOString())}</span>
              <select value="" disabled={busy} aria-label={`Give ${p.name} a role`} onChange={(e) => giveRole(p, e.target.value as StaffRole)}>
                <option value="">Choose role…</option>
                {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </>
          )}
        </PeopleList>
      </div>
    </>
  )
}
