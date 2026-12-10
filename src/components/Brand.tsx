import { Link } from 'react-router-dom'
import { LOGO_URL } from '../constants'

export function Brand({ to }: { to: string }) {
  return (
    <Link to={to} className="brand">
      <img src={LOGO_URL} alt="Martin Luther Christian University" className="brand-logo" />
      <span className="brand-name">Unit Plan Portal</span>
    </Link>
  )
}
