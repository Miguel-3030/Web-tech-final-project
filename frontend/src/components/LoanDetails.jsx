import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { date, INTEREST_LABELS, money } from '../format.js'
import Alert from './Alert.jsx'
import StatusBadge from './StatusBadge.jsx'

/** Modal showing one loan, its repayment history and a payment form. */
export default function LoanDetails({ loanId, onClose, onChanged }) {
  const [loan, setLoan] = useState(null)
  const [payments, setPayments] = useState([])
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    try {
      const [l, p] = await Promise.all([api.getLoan(loanId), api.loanPayments(loanId)])
      setLoan(l)
      setPayments(p)
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [loanId])

  async function pay(e) {
    e.preventDefault()
    setError(''); setSuccess('')
    const value = Number(amount)
    if (!amount || Number.isNaN(value) || value <= 0) return setError('Enter a payment amount greater than 0')
    if (value > Number(loan.balance)) return setError(`Payment cannot exceed the balance (${money(loan.balance)})`)
    setBusy(true)
    try {
      await api.pay(loan.id, value)
      setSuccess('Payment recorded successfully')
      setAmount('')
      await load()
      onChanged?.()
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <h3>Loan #{loanId}</h3>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">×</button>
        </div>
        <Alert type="error" onClose={() => setError('')}>{error}</Alert>
        <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>

        {!loan ? <p>Loading…</p> : (
          <>
            <dl className="details">
              <dt>Client</dt><dd>{loan.clientName} ({loan.phone})</dd>
              <dt>Status</dt><dd><StatusBadge status={loan.status} /></dd>
              <dt>Amount borrowed</dt><dd>{money(loan.principal)}</dd>
              <dt>Interest</dt>
              <dd>{money(loan.interestAmount)} ({loan.interestRate}% p.a., {INTEREST_LABELS[loan.interestType]})</dd>
              <dt>Total payable</dt><dd>{money(loan.totalPayable)}</dd>
              <dt>Term / installment</dt><dd>{loan.termMonths} months · {money(loan.monthlyInstallment)} per month</dd>
              <dt>Amount paid</dt><dd>{money(loan.amountPaid)}</dd>
              <dt>Amount left</dt><dd><strong>{money(loan.balance)}</strong></dd>
              <dt>Applied</dt><dd>{date(loan.appliedAt)}</dd>
              {loan.decidedAt && (<><dt>Decision</dt><dd>{date(loan.decidedAt)} by {loan.decidedBy}</dd></>)}
            </dl>

            {loan.status === 'ACTIVE' && (
              <form onSubmit={pay} className="pay-form" noValidate>
                <input type="number" min="0.01" step="0.01" placeholder="Payment amount"
                       value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Payment amount" />
                <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Make a payment'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setAmount(String(loan.monthlyInstallment))}>
                  Use installment
                </button>
              </form>
            )}

            <h4>Payment history</h4>
            {payments.length === 0 ? <p className="muted">No payments yet.</p> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Amount</th><th>Recorded by</th></tr></thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id}><td>{date(p.paidAt)}</td><td>{money(p.amount)}</td><td>{p.recordedBy}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
