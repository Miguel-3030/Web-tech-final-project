import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import Alert from '../components/Alert.jsx'
import Field from '../components/Field.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    const found = {}
    if (!username.trim()) found.username = 'Username is required'
    if (!password) found.password = 'Password is required'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const s = await login(username.trim(), password)
      navigate(s.role === 'CLIENT' ? '/my-loans' : '/staff')
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return (
    <section className="card narrow">
      <h2>Log in</h2>
      <form onSubmit={submit} noValidate className="form-grid">
        <Alert type="error">{error}</Alert>
        <Field label="Username" error={errors.username}>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus />
        </Field>
        <Field label="Password" error={errors.password}>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                 autoComplete="current-password" />
        </Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
      </form>
    </section>
  )
}
