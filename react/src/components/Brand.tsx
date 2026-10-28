import { Link } from 'react-router-dom'
import logo from '../assets/mlcu-logo.png'

export function Brand({ to }: { to: string }) {
  return (
    <Link to={to} className="brand">
      <img src={logo} alt="Martin Luther Christian University" className="brand-logo" />
      <span className="brand-name">Unit Plan Portal</span>
    </Link>
  )
}
