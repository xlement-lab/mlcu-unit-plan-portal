import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/mlcu-logo.png'
import { Decor } from '../components/Decor'
import { USERS } from '../mockData'
import { useStore } from '../store'

const BLURB = {
  faculty: 'Create, edit and submit unit plans.',
  education: 'Review submitted plans; accept or send back for changes.',
  academic: 'View every submission and its status.',
}

export function Login() {
  const { login, resetDemo } = useStore()
  const navigate = useNavigate()

  return (
    <div className="app">
      <Decor />
      <main className="main login">
        <img src={logo} alt="Martin Luther Christian University" className="login-logo" />
        <h1 className="sheet-title">Unit Plan Portal</h1>
        <p className="sheet-sub">Dummy sign-in: pick a user to preview that role.</p>
        <div className="login-grid">
          {USERS.map((u) => (
            <button
              key={u.id}
              className="login-card"
              onClick={() => {
                login(u)
                navigate(`/${u.role}`)
              }}
            >
              <span className={`role-chip role-${u.role}`}>{u.role}</span>
              <strong>{u.name}</strong>
              <span className="muted">{u.email}</span>
              <span className="muted small">{BLURB[u.role]}</span>
            </button>
          ))}
        </div>
        <div className="action-row center">
          <Link to="/browse" className="btn">Browse published unit plans</Link>
          <button className="btn btn-ghost btn-sm" onClick={resetDemo}>Reset demo data</button>
        </div>
      </main>
    </div>
  )
}
