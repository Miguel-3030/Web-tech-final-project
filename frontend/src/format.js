// Change this to your currency code.
export const CURRENCY = 'RWF'

export const money = (n) =>
  `${CURRENCY} ${Number(n ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const date = (d) => (d ? new Date(d).toLocaleString() : '—')

export const INTEREST_LABELS = { FLAT: 'Flat', REDUCING_BALANCE: 'Reducing balance' }
export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  LOAN_OFFICER: 'Loan officer',
  MANAGING_DIRECTOR: 'Managing director',
  CLIENT: 'Client',
}
