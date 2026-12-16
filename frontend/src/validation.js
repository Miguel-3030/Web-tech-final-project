// Client-side validation. The server validates again, so these rules mirror the back end.
export function validateLoanFields(v, { needsRate = false } = {}) {
  const e = {}
  const principal = Number(v.principal)
  if (!v.principal || Number.isNaN(principal)) e.principal = 'Loan amount is required'
  else if (principal < 1000) e.principal = 'Minimum loan amount is 1,000'
  else if (principal > 100000000) e.principal = 'Maximum loan amount is 100,000,000'

  const term = Number(v.termMonths)
  if (!v.termMonths) e.termMonths = 'Term is required'
  else if (!Number.isInteger(term) || term < 1 || term > 60) e.termMonths = 'Term must be 1-60 months'

  if (!v.interestType) e.interestType = 'Choose an interest type'

  if (needsRate) {
    const rate = Number(v.interestRate)
    if (v.interestRate === '' || Number.isNaN(rate)) e.interestRate = 'Interest rate is required'
    else if (rate < 0 || rate > 100) e.interestRate = 'Rate must be between 0 and 100'
  }
  return e
}

export function validatePersonFields(v) {
  const e = {}
  if (!v.fullName?.trim() || v.fullName.trim().length < 3) e.fullName = 'Full name must be at least 3 characters'
  if (v.nationalId !== undefined && !/^[A-Za-z0-9]{6,20}$/.test(v.nationalId || ''))
    e.nationalId = 'National ID must be 6-20 letters/digits'
  if (!/^\+?[0-9]{9,15}$/.test(v.phone || '')) e.phone = 'Phone must be 9-15 digits (optional leading +)'
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Email format is invalid'
  return e
}
