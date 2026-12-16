import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { ROLE_LABELS } from '../format.js'

export default function Navbar() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const home = session ? (session.role === 'CLIENT' ? '/my-loans' : '/staff') : '/'

  return (
    <header className="navbar">
      <Link to={home} className="brand">💳 LoanDesk</Link>
      <nav>
        {!session && <Link to="/">Apply</Link>}
        {!session && <Link to="/login" className="btn btn-primary">Log in</Link>}
        {session && (
          <>
            <span className="who">{session.fullName} · {ROLE_LABELS[session.role]}</span>
            <Link to="/account">Password</Link>
            <button className="btn btn-ghost" onClick={async () => { await logout(); navigate('/') }}>Log out</button>
          </>
        )}
      </nav>
    </header>
  )
}
