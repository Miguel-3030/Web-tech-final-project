import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Alert from '../components/Alert.jsx'
import LoanDetails from '../components/LoanDetails.jsx'
import LoanForm from '../components/LoanForm.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { date, money } from '../format.js'

export default function ClientDashboard() {
  const [loans, setLoans] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [openId, setOpenId] = useState(null)

  async function load() {
    try { setLoans(await api.myLoans()) } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [])

  const hasOpen = loans?.some((l) => l.status === 'PENDING' || l.status === 'ACTIVE')
  const active = loans?.find((l) => l.status === 'ACTIVE')

  async function apply(payload) {
    await api.applyMine(payload)
    setSuccess('Your new application was submitted and is waiting for review.')
    load()
  }

  return (
    <>
      <h2>My loans</h2>
      <Alert type="error" onClose={() => setError('')}>{error}</Alert>
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>

      {active && (
        <section className="card summary">
          <div><span className="muted">Amount left to pay</span><strong>{money(active.balance)}</strong></div>
          <div><span className="muted">Monthly installment</span><strong>{money(active.monthlyInstallment)}</strong></div>
          <div><span className="muted">Already paid</span><strong>{money(active.amountPaid)}</strong></div>
          <button className="btn btn-primary" onClick={() => setOpenId(active.id)}>Make a payment</button>
        </section>
      )}

      <section className="card">
        {loans === null ? <p>Loading…</p> : loans.length === 0 ? <p className="muted">You have no loans yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Applied</th><th>Amount</th><th>Total payable</th><th>Balance</th><th>Status</th><th /></tr></thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l.id}>
                    <td>{l.id}</td><td>{date(l.appliedAt)}</td><td>{money(l.principal)}</td>
                    <td>{money(l.totalPayable)}</td><td>{money(l.balance)}</td>
                    <td><StatusBadge status={l.status} /></td>
                    <td><button className="btn btn-small" onClick={() => setOpenId(l.id)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h3>Apply for a new loan</h3>
        {hasOpen
          ? <p className="muted">You can apply again once your current loan is completed or rejected.</p>
          : <LoanForm mode="client" onSubmit={apply} submitLabel="Apply" />}
      </section>

      {openId && <LoanDetails loanId={openId} onClose={() => setOpenId(null)} onChanged={load} />}
    </>
  )
}
