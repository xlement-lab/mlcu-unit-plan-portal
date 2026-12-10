import { deleteDoc, doc, setDoc } from 'firebase/firestore'
import { useState, type FormEvent } from 'react'
import { Loading } from '../components/Status'
import { UNIVERSITY_DOMAIN } from '../constants'
import { db } from '../firebase'
import { useStore } from '../store'
import type { StaffMember, StaffRole } from '../types'
import { useStaff } from '../useCollection'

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

export function StaffPage() {
  const { user } = useStore()
  const { items, loading, failed } = useStaff()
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

  const add = async (e: FormEvent) => {
    e.preventDefault()
    const id = email.trim().toLowerCase()
    if (!name.trim()) return setError('Enter a name.')
    if (items.some((s) => s.email === id)) return setError(`${id} is already on the list.`)
    if (!id.endsWith(`@${UNIVERSITY_DOMAIN}`) && !confirm(`${id} is not a university address. Give it staff access anyway?`)) return
    if (await put({ email: id, name: name.trim(), role })) {
      setName('')
      setEmail('')
    }
  }

  if (loading) return <Loading />

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Staff</h1>
          <p className="muted">Who can use Faculty login, and what they can do. Everyone else with a university account can only browse.</p>
        </div>
      </div>
      {(error || failed) && <p className="note note-error" role="alert">{error || 'Could not load the staff list. Refresh to try again.'}</p>}

      <form className="panel staff-add" onSubmit={add}>
        <label className="field">
          <span className="field-label">Name</span>
          <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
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

      <div className="panel table-wrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {[...items].sort((a, b) => a.name.localeCompare(b.name)).map((s) => {
              const self = s.email === user?.email
              return (
                <tr key={s.email}>
                  <td>{s.name}{self && <span className="muted small"> (you)</span>}</td>
                  <td>{s.email}</td>
                  <td>
                    <RoleSelect value={s.role} label={`Role for ${s.name}`} disabled={self || busy} onChange={(r) => void put({ ...s, role: r })} />
                  </td>
                  <td>
                    {!self && (
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={busy}
                        onClick={() => {
                          if (confirm(`Remove ${s.name} from staff? Their unit plans are kept.`)) void attempt(() => deleteDoc(doc(db, 'staff', s.email)))
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
