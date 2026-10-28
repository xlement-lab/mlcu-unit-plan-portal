import type { ReactNode } from 'react'
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import type { Role } from '../types'
import { Brand } from './Brand'
import { Decor } from './Decor'

const NAV: Record<Role, { to: string; label: string }[]> = {
  faculty: [
    { to: '/faculty', label: 'My unit plans' },
    { to: '/faculty/new', label: 'New unit plan' },
  ],
  education: [
    { to: '/education', label: 'Review queue' },
    { to: '/education/faculty', label: 'By faculty' },
    { to: '/education/catalogue', label: 'Catalogue' },
  ],
  academic: [
    { to: '/academic', label: 'Submissions' },
    { to: '/academic/faculty', label: 'By faculty' },
  ],
}

const ROLE_LABEL: Record<Role, string> = {
  faculty: 'Faculty',
  education: 'Education',
  academic: 'Academic',
}

export function Layout() {
  const { user, logout } = useStore()
  const navigate = useNavigate()
  if (!user) return <Navigate to="/" replace />

  return (
    <div className="app">
      <Decor />
      <header className="topbar">
        <Brand to={`/${user.role}`} />
        <nav className="nav">
          {NAV[user.role].map((n) => (
            <NavLink key={n.to} to={n.to} end>{n.label}</NavLink>
          ))}
          <NavLink to="/browse">Public view</NavLink>
        </nav>
        <div className="who">
          <span className={`role-chip role-${user.role}`}>{ROLE_LABEL[user.role]}</span>
          <span className="who-name">{user.name}</span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              logout()
              navigate('/')
            }}
          >
            Switch user
          </button>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}

/** Blocks a page for roles that should not see it. */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useStore()
  if (!user) return <Navigate to="/" replace />
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />
  return <>{children}</>
}
