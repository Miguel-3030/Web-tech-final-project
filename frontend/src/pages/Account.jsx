import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearSession } from '../api.js'
import { useAuth } from '../AuthContext.jsx'
import Alert from '../components/Alert.jsx'
import Field from '../components/Field.jsx'

export default function Account() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    const found = {}
    if (!current) found.current = 'Current password is required'
    if (next.length < 8) found.next = 'New password must be at least 8 characters'
    if (confirm !== next) found.confirm = 'Passwords do not match'
    setErrors(found)
    if (Object.keys(found).length) return
    try {
      await api.changePassword(current, next)
      clearSession()
      await logout()
      navigate('/login')
    } catch (err) { setError(err.message) }
  }

  return (
    <section className="card narrow">
      <h2>Change password</h2>
      <form onSubmit={submit} noValidate className="form-grid">
        <Alert type="error">{error}</Alert>
        <Field label="Current password" error={errors.current}>
          <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
        </Field>
        <Field label="New password" error={errors.next}>
          <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
        </Field>
        <Field label="Confirm new password" error={errors.confirm}>
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </Field>
        <button className="btn btn-primary">Change password</button>
      </form>
    </section>
  )
}
