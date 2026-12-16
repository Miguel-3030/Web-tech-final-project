import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../AuthContext.jsx'
import Alert from '../components/Alert.jsx'
import Field from '../components/Field.jsx'
import LoanDetails from '../components/LoanDetails.jsx'
import LoanForm from '../components/LoanForm.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { date, INTEREST_LABELS, money } from '../format.js'
import { validatePersonFields } from '../validation.js'

const TABS = ['Overview', 'Loans', 'Clients', 'Register loan']

export default function StaffDashboard() {
  const { session } = useAuth()
  const role = session.role
  const canEdit = role === 'ADMIN' || role === 'LOAN_OFFICER'
  const canDecide = role === 'ADMIN' || role === 'MANAGING_DIRECTOR'
  const canDelete = role === 'ADMIN'

  const [tab, setTab] = useState('Overview')
  const [stats, setStats] = useState(null)
  const [loans, setLoans] = useState([])
  const [clients, setClients] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [credentials, setCredentials] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [editing, setEditing] = useState(null)
  const [editingClient, setEditingClient] = useState(null)

  async function loadAll() {
    try {
      const [s, l, c] = await Promise.all([api.dashboard(), api.listLoans(), api.listClients()])
      setStats(s); setLoans(l); setClients(c)
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { loadAll() }, [])

  async function run(action, okMessage) {
    setError(''); setSuccess('')
    try {
      const result = await action()
      setSuccess(okMessage)
      await loadAll()
      return result
    } catch (e) { setError(e.message) }
  }

  async function approve(l) {
    if (!window.confirm(`Approve loan #${l.id} for ${l.clientName}?`)) return
    const res = await run(() => api.approveLoan(l.id), `Loan #${l.id} approved`)
    if (res?.newAccountUsername) setCredentials({ name: l.clientName, ...res })
  }
  const reject = (l) =>
    window.confirm(`Reject loan #${l.id} for ${l.clientName}?`) && run(() => api.rejectLoan(l.id), `Loan #${l.id} rejected`)
  const remove = (l) =>
    window.confirm(`Delete loan #${l.id}? This cannot be undone.`) && run(() => api.deleteLoan(l.id), `Loan #${l.id} deleted`)

  const shown = loans.filter((l) =>
    (filter === 'ALL' || l.status === filter) &&
    (`${l.clientName} ${l.nationalId} ${l.id}`.toLowerCase().includes(search.toLowerCase())))

  return (
    <>
      <h2>Staff dashboard</h2>
      <div className="tabs" role="tablist">
        {TABS.filter((t) => t !== 'Register loan' || canEdit).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'tab active' : 'tab'}
                  onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <Alert type="error" onClose={() => setError('')}>{error}</Alert>
      <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>
      {credentials && (
        <Alert type="info" onClose={() => setCredentials(null)}>
          Login created for {credentials.name}. Username: <strong>{credentials.newAccountUsername}</strong> ·
          Temporary password: <strong>{credentials.temporaryPassword}</strong> — shown only once; give it to the
          client and ask them to change it.
        </Alert>
      )}

      {tab === 'Overview' && stats && (
        <div className="stat-grid">
          <Stat label="Pending approval" value={stats.pendingLoans} />
          <Stat label="Active loans" value={stats.activeLoans} />
          <Stat label="Completed loans" value={stats.completedLoans} />
          <Stat label="Rejected" value={stats.rejectedLoans} />
          <Stat label="Clients" value={stats.totalClients} />
          <Stat label="Total disbursed" value={money(stats.totalDisbursed)} />
          <Stat label="Outstanding balance" value={money(stats.outstandingBalance)} />
        </div>
      )}

      {tab === 'Loans' && (
        <section className="card">
          <div className="toolbar">
            <input placeholder="Search name, ID or loan #" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
              {['ALL', 'PENDING', 'ACTIVE', 'COMPLETED', 'REJECTED'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>#</th><th>Client</th><th>Amount</th><th>Type</th><th>Balance</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {shown.length === 0 && <tr><td colSpan="7" className="muted">No loans found.</td></tr>}
                {shown.map((l) => (
                  <tr key={l.id}>
                    <td>{l.id}</td><td>{l.clientName}<br /><small className="muted">{l.nationalId}</small></td>
                    <td>{money(l.principal)}</td><td>{INTEREST_LABELS[l.interestType]} · {l.interestRate}%</td>
                    <td>{money(l.balance)}</td><td><StatusBadge status={l.status} /></td>
                    <td className="actions">
                      <button className="btn btn-small" onClick={() => setOpenId(l.id)}>View</button>
                      {l.status === 'PENDING' && canEdit && <button className="btn btn-small" onClick={() => setEditing(l)}>Edit</button>}
                      {l.status === 'PENDING' && canDecide && <button className="btn btn-small btn-ok" onClick={() => approve(l)}>Approve</button>}
                      {l.status === 'PENDING' && canDecide && <button className="btn btn-small btn-danger" onClick={() => reject(l)}>Reject</button>}
                      {canDelete && <button className="btn btn-small btn-danger" onClick={() => remove(l)}>Delete</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'Clients' && (
        <section className="card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>National ID</th><th>Phone</th><th>Email</th><th>Login</th><th /></tr></thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id}>
                    <td>{c.fullName}</td><td>{c.nationalId}</td><td>{c.phone}</td><td>{c.email || '—'}</td>
                    <td>{c.hasAccount ? 'Yes' : 'Not yet'}</td>
                    <td>{canEdit && <button className="btn btn-small" onClick={() => setEditingClient(c)}>Edit</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'Register loan' && canEdit && (
        <section className="card">
          <h3>Register a loan for a client</h3>
          <p className="muted">If the National ID already exists, the client's details are updated and the loan is attached to them.</p>
          <LoanForm mode="staff" submitLabel="Register loan" onSubmit={async (p) => {
            const l = await api.registerLoan(p)
            setSuccess(`Loan #${l.id} registered for ${l.clientName} and is waiting for approval`)
            loadAll()
          }} />
        </section>
      )}

      {openId && <LoanDetails loanId={openId} onClose={() => setOpenId(null)} onChanged={loadAll} />}

      {editing && (
        <Modal title={`Edit loan #${editing.id}`} onClose={() => setEditing(null)}>
          <LoanForm mode="edit" submitLabel="Save changes"
            initial={{ principal: editing.principal, termMonths: editing.termMonths,
                       interestType: editing.interestType, interestRate: editing.interestRate }}
            onSubmit={async (p) => {
              await api.updateLoan(editing.id, p)
              setEditing(null)
              setSuccess(`Loan #${editing.id} updated`)
              loadAll()
            }} />
        </Modal>
      )}

      {editingClient && (
        <Modal title={`Edit ${editingClient.fullName}`} onClose={() => setEditingClient(null)}>
          <ClientEditForm client={editingClient} onSaved={() => {
            setEditingClient(null); setSuccess('Client updated'); loadAll()
          }} />
        </Modal>
      )}
    </>
  )
}

function Stat({ label, value }) {
  return <div className="stat"><span className="muted">{label}</span><strong>{value}</strong></div>
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head"><h3>{title}</h3>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">×</button></div>
        {children}
      </div>
    </div>
  )
}

function ClientEditForm({ client, onSaved }) {
  const [v, setV] = useState({ fullName: client.fullName, phone: client.phone,
                               email: client.email || '', address: client.address || '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    const found = validatePersonFields(v)
    setErrors(found)
    if (Object.keys(found).length) return
    try {
      await api.updateClient(client.id, { ...v, email: v.email || null, address: v.address || null })
      onSaved()
    } catch (err) { setError(err.message); setErrors(err.fieldErrors || {}) }
  }

  return (
    <form onSubmit={submit} noValidate className="form-grid">
      <Alert type="error">{error}</Alert>
      <Field label="Full name" error={errors.fullName}><input value={v.fullName} onChange={set('fullName')} /></Field>
      <Field label="Phone" error={errors.phone}><input value={v.phone} onChange={set('phone')} /></Field>
      <Field label="Email" error={errors.email}><input value={v.email} onChange={set('email')} /></Field>
      <Field label="Address" error={errors.address}><input value={v.address} onChange={set('address')} /></Field>
      <button className="btn btn-primary">Save</button>
    </form>
  )
}
