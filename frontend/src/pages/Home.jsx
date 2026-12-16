import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import Alert from '../components/Alert.jsx'
import LoanForm from '../components/LoanForm.jsx'
import { money } from '../format.js'

const RATE = 10 // default yearly rate (%), same as the back end

function estimate(principal, months, type) {
  const p = Number(principal), n = Number(months)
  if (!p || !n) return null
  let total
  if (type === 'FLAT') {
    total = p + (p * RATE * n) / 1200
  } else {
    const r = RATE / 1200
    const f = Math.pow(1 + r, n)
    total = ((p * r * f) / (f - 1)) * n
  }
  return { monthly: total / n, total, interest: total - p }
}

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

const FEATURES = [
  { icon: '⚡', title: 'Apply in minutes', text: 'One short form. No paperwork and no queues.' },
  { icon: '🔍', title: 'No surprises', text: 'See your interest and monthly installment up front.' },
  { icon: '📱', title: 'Track everything', text: 'Log in to see your balance and every payment you made.' },
  { icon: '🛡️', title: 'Safe and private', text: 'Your details are protected and visible only to our staff.' },
]

const STEPS = [
  ['Apply', 'Fill in the short form below.'],
  ['Review', 'A loan officer checks your request.'],
  ['Approval', 'The director decides. Approved clients get a login.'],
  ['Repay', 'Pay online and watch your balance go down.'],
]

const FAQ = [
  ['How much interest do you charge?', 'The standard rate is 10% per year. Choose flat interest (fixed on the full amount) or reducing balance (interest only on what you still owe).'],
  ['How long does approval take?', 'A loan officer reviews your request and the managing director makes the final decision. We contact you on the phone number you give us.'],
  ['Can I have more than one loan?', 'One at a time. You can apply again once your current loan is completed or rejected.'],
  ['How do I repay?', 'After approval you get a personal login. Sign in to see your balance and record each payment.'],
]

export default function Home() {
  const [submitted, setSubmitted] = useState(null)
  const [calc, setCalc] = useState({ amount: 500000, months: 12, type: 'FLAT' })
  const result = useMemo(() => estimate(calc.amount, calc.months, calc.type), [calc])

  async function apply(payload) {
    setSubmitted(await api.apply(payload))
  }

  return (
    <div className="lp">
      {/* ---------- HERO ---------- */}
      <section className="lp-hero">
        <div className="lp-hero-text">
          <span className="lp-pill">● Fast, fair, transparent lending</span>
          <h1>Borrow with confidence. <span>Repay with clarity.</span></h1>
          <p>Apply online in minutes, know exactly what you will pay back, and follow every payment from your own account.</p>
          <div className="lp-actions">
            <button className="btn btn-gold" onClick={() => go('apply')}>Apply now</button>
            <button className="btn btn-glass" onClick={() => go('calculator')}>Estimate repayment</button>
          </div>
          <p className="lp-small">Already a client? <Link to="/login">Log in</Link></p>
        </div>

        <div className="lp-hero-visual" aria-hidden="true">
          <div className="lp-card">
            <div className="lp-card-top">
              <span>Your loan</span><span className="lp-live">Active</span>
            </div>
            <div className="lp-amount">RWF 640,000</div>
            <div className="lp-muted">left to pay</div>
            <div className="lp-bar"><i style={{ width: '42%' }} /></div>
            <div className="lp-card-row"><span>Paid so far</span><strong>RWF 460,000</strong></div>
            <div className="lp-card-row"><span>Next installment</span><strong>RWF 91,667</strong></div>
          </div>
          <div className="lp-chip lp-chip-1">✅ Loan approved</div>
          <div className="lp-chip lp-chip-2">💸 Payment received</div>
          <div className="lp-note">Example dashboard</div>
        </div>
      </section>

      {/* ---------- TRUST STRIP ---------- */}
      <section className="lp-strip">
        <div><strong>10%</strong><span>standard yearly rate</span></div>
        <div><strong>1 – 60</strong><span>months to repay</span></div>
        <div><strong>2</strong><span>interest options</span></div>
        <div><strong>24/7</strong><span>balance tracking</span></div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="lp-section">
        <h2>Why people choose us</h2>
        <p className="lp-sub">Simple lending without the stress.</p>
        <div className="lp-grid">
          {FEATURES.map((f) => (
            <article className="lp-feature" key={f.title}>
              <div className="lp-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section className="lp-section">
        <h2>How it works</h2>
        <p className="lp-sub">Four simple steps from application to repayment.</p>
        <ol className="lp-steps">
          {STEPS.map(([t, d], i) => (
            <li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
          ))}
        </ol>
      </section>

      {/* ---------- CALCULATOR ---------- */}
      <section className="lp-calc" id="calculator">
        <div className="lp-calc-controls">
          <h2>Estimate your repayment</h2>
          <p className="lp-sub left">Standard {RATE}% yearly rate. The final figures are confirmed when you apply.</p>

          <label>Loan amount <b>{money(calc.amount)}</b>
            <input type="range" min="50000" max="5000000" step="50000" value={calc.amount}
                   onChange={(e) => setCalc({ ...calc, amount: e.target.value })} />
          </label>
          <label>Repayment period <b>{calc.months} month{calc.months > 1 ? 's' : ''}</b>
            <input type="range" min="1" max="60" step="1" value={calc.months}
                   onChange={(e) => setCalc({ ...calc, months: e.target.value })} />
          </label>
          <div className="lp-toggle" role="group" aria-label="Interest type">
            <button className={calc.type === 'FLAT' ? 'on' : ''} onClick={() => setCalc({ ...calc, type: 'FLAT' })}>Flat</button>
            <button className={calc.type === 'REDUCING_BALANCE' ? 'on' : ''} onClick={() => setCalc({ ...calc, type: 'REDUCING_BALANCE' })}>Reducing balance</button>
          </div>
        </div>

        <div className="lp-calc-result">
          <span>Monthly installment</span>
          <strong>{result ? money(result.monthly) : '—'}</strong>
          {result && (
            <dl>
              <dt>Amount borrowed</dt><dd>{money(calc.amount)}</dd>
              <dt>Total interest</dt><dd>{money(result.interest)}</dd>
              <dt>Total to repay</dt><dd>{money(result.total)}</dd>
            </dl>
          )}
          <button className="btn btn-gold" onClick={() => go('apply')}>Apply for this loan</button>
        </div>
      </section>

      {/* ---------- APPLICATION FORM ---------- */}
      <section className="lp-apply" id="apply">
        <div className="lp-apply-side">
          <h2>Apply for a loan</h2>
          <p>Tell us a little about you and the loan you need. A loan officer will review it and contact you.</p>
          <ul>
            <li>✔ Takes about two minutes</li>
            <li>✔ No account needed to apply</li>
            <li>✔ You get a login once approved</li>
          </ul>
        </div>
        <div className="lp-apply-form">
          {submitted ? (
            <>
              <Alert type="success">
                Application #{submitted.id} received for {submitted.clientName}. Amount {money(submitted.principal)},
                total repayable {money(submitted.totalPayable)} ({money(submitted.monthlyInstallment)} per month).
                We will contact you on {submitted.phone} once it has been reviewed.
              </Alert>
              <button className="btn" onClick={() => setSubmitted(null)}>Submit another application</button>
            </>
          ) : (
            <LoanForm mode="public" onSubmit={apply} submitLabel="Submit application" />
          )}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="lp-section">
        <h2>Frequently asked questions</h2>
        <div className="lp-faq">
          {FAQ.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </section>

      {/* ---------- CTA BAND ---------- */}
      <section className="lp-cta">
        <h2>Ready to get started?</h2>
        <p>Apply now and hear back from our team soon.</p>
        <button className="btn btn-gold" onClick={() => go('apply')}>Start your application</button>
      </section>
    </div>
  )
}