import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LOGO_URL } from '../constants'
import { Decor } from './Decor'

/** Centred logo and title shared by the welcome and sign-in pages. */
export function AuthShell({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  return (
    <div className="app">
      <Decor />
      <main className="main login">
        <Link to="/"><img src={LOGO_URL} alt="Martin Luther Christian University" className="login-logo" /></Link>
        <h1 className="sheet-title">Unit Plan Portal</h1>
        <p className="sheet-sub">{subtitle}</p>
        {children}
      </main>
    </div>
  )
}
