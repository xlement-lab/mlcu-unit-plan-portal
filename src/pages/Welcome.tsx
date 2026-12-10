import { useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { useStore } from '../store'
import { homePath } from '../utils'

/** Shown in place of any page while signed out, so the page opens once signed in. */
export function Welcome() {
  const { signIn, signInError, checkingAccount } = useStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // The buttons stay enabled: Firebase takes several seconds to notice a closed Google
  // window, and clicking again simply replaces the earlier attempt.
  const start = async (toDashboard: boolean) => {
    const user = await signIn()
    if (!user || !toDashboard || pathname !== '/') return
    if (user.role === 'viewer') navigate('/', { state: { notStaff: true } })
    else navigate(homePath(user.role))
  }

  return (
    <AuthShell subtitle="Sign in with your university Google account.">
      <div className="welcome-actions">
        {checkingAccount && <p className="muted" role="status">Checking your account…</p>}
        {signInError && <p className="note note-error" role="alert">{signInError}</p>}
        <button className="btn btn-primary btn-lg" onClick={() => start(false)}>Browse unit plans</button>
        <button className="btn" onClick={() => start(true)}>Faculty login</button>
      </div>
    </AuthShell>
  )
}
