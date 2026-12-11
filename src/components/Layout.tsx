import type { ReactNode } from 'react'
import { Navigate, NavLink, Outlet } from 'react-router-dom'
import { ROLE_LABELS } from '../constants'
import { useStore } from '../store'
import type { Role, StaffRole } from '../types'
import { Welcome } from '../pages/Welcome'
import { homePath } from '../utils'
import { Brand } from './Brand'
import { Decor } from './Decor'
import { ErrorBanner, Loading } from './Status'

// Links for each role, shown before the ones every staff member has.
const MANAGER_NAV = [
  { to: '/education', label: 'Review queue' },
  { to: '/education/faculty', label: 'By faculty' },
  { to: '/education/catalogue', label: 'Catalogue' },
  { to: '/education/staff', label: 'Staff' },
]
const NAV: Record<StaffRole, { to: string; label: string }[]> = {
  faculty: [],
  education: MANAGER_NAV,
  admin: MANAGER_NAV,
  overview: [
    { to: '/overview', label: 'Submissions' },
    { to: '/overview/faculty', label: 'By faculty' },
  ],
}

export function Layout() {
  const { user, loading, logout } = useStore()
  if (loading) return <Loading />
  if (!user) return <Welcome />
  if (user.role === 'viewer') return <Navigate to="/" replace />

  return (
    <div className="app">
      <Decor />
      <header className="topbar">
        <Brand to={homePath(user.role)} />
        <nav className="nav nav-row">
          {NAV[user.role].map((n) => (
            <NavLink key={n.to} to={n.to} end>{n.label}</NavLink>
          ))}
          <NavLink to="/faculty" end>My unit plans</NavLink>
          <NavLink to="/faculty/new">New unit plan</NavLink>
          <NavLink to="/">Published plans</NavLink>
        </nav>
        <div className="who">
          <span className={`role-chip role-${user.role}`}>{ROLE_LABELS[user.role]}</span>
          <span className="who-name">{user.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main className="main">
        <ErrorBanner />
        <Outlet />
      </main>
    </div>
  )
}

/** Blocks a page for roles that should not see it. */
export function RequireRole({ allow, children }: { allow: (role: Role) => boolean; children: ReactNode }) {
  const { user } = useStore()
  if (!user) return null // Layout shows the sign-in page instead.
  if (!allow(user.role)) return <Navigate to={homePath(user.role)} replace />
  return <>{children}</>
}
