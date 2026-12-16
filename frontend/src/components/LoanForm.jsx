import { useState } from 'react'
import Field from './Field.jsx'
import Alert from './Alert.jsx'
import { validateLoanFields, validatePersonFields } from '../validation.js'

/**
 * One form used in four places:
 *  mode="public"  - homepage application (client details + loan)
 *  mode="staff"   - staff registering a loan (client details + loan + custom rate)
 *  mode="client"  - logged-in client applying (loan only)
 *  mode="edit"    - staff editing a pending loan (loan + rate)
 */
export default function LoanForm({ mode, initial = {}, onSubmit, submitLabel = 'Submit' }) {
  const withPerson = mode === 'public' || mode === 'staff'
  const withRate = mode === 'staff' || mode === 'edit'

  const [values, setValues] = useState({
    fullName: '', nationalId: '', phone: '', email: '', address: '',
    principal: '', termMonths: '12', interestType: 'FLAT', interestRate: mode === 'edit' ? '' : '10',
    ...initial,
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    const found = {
      ...(withPerson ? validatePersonFields(values) : {}),
      ...validateLoanFields(values, { needsRate: mode === 'edit' }),
    }
    if (mode === 'staff' && values.interestRate !== '') {
      const r = Number(values.interestRate)
      if (Number.isNaN(r) || r < 0 || r > 100) found.interestRate = 'Rate must be between 0 and 100'
    }
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = {
      principal: Number(values.principal),
      termMonths: Number(values.termMonths),
      interestType: values.interestType,
    }
    if (withPerson) {
      Object.assign(payload, {
        fullName: values.fullName.trim(), nationalId: values.nationalId.trim(),
        phone: values.phone.trim(), email: values.email.trim() || null, address: values.address.trim() || null,
      })
    }
    if (withRate) payload.interestRate = values.interestRate === '' ? null : Number(values.interestRate)

    setBusy(true)
    try {
      await onSubmit(payload)
      if (mode === 'public' || mode === 'client' || mode === 'staff') {
        setValues((v) => ({ ...v, fullName: '', nationalId: '', phone: '', email: '', address: '', principal: '' }))
      }
    } catch (err) {
      setServerError(err.message)
      if (err.fieldErrors) setErrors((prev) => ({ ...prev, ...err.fieldErrors }))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form-grid">
      <Alert type="error">{serverError}</Alert>

      {withPerson && (
        <>
          <Field label="Full name" error={errors.fullName}>
            <input value={values.fullName} onChange={set('fullName')} maxLength={100} />
          </Field>
          <Field label="National ID" error={errors.nationalId}>
            <input value={values.nationalId} onChange={set('nationalId')} maxLength={20} />
          </Field>
          <Field label="Phone" error={errors.phone} hint="e.g. +250780000000">
            <input value={values.phone} onChange={set('phone')} inputMode="tel" />
          </Field>
          <Field label="Email (optional)" error={errors.email}>
            <input type="email" value={values.email} onChange={set('email')} />
          </Field>
          <Field label="Address (optional)" error={errors.address}>
            <input value={values.address} onChange={set('address')} maxLength={200} />
          </Field>
        </>
      )}

      <Field label="Loan amount" error={errors.principal}>
        <input type="number" min="1000" step="0.01" value={values.principal} onChange={set('principal')} />
      </Field>
      <Field label="Term (months)" error={errors.termMonths}>
        <input type="number" min="1" max="60" step="1" value={values.termMonths} onChange={set('termMonths')} />
      </Field>
      <Field label="Interest type" error={errors.interestType}
             hint="Flat: fixed interest on the full amount. Reducing: interest on what is left.">
        <select value={values.interestType} onChange={set('interestType')}>
          <option value="FLAT">Flat</option>
          <option value="REDUCING_BALANCE">Reducing balance</option>
        </select>
      </Field>
      {withRate && (
        <Field label="Annual interest rate (%)" error={errors.interestRate}
               hint={mode === 'staff' ? 'Leave empty for the default (10%)' : undefined}>
          <input type="number" min="0" max="100" step="0.01" value={values.interestRate ?? ''}
                 onChange={set('interestRate')} />
        </Field>
      )}

      <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : submitLabel}</button>
    </form>
  )
}
