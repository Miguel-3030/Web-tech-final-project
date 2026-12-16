// All communication with the Spring Boot REST API goes through this file.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const KEY = 'lms.session'

export function getSession() {
  try { return JSON.parse(sessionStorage.getItem(KEY)) } catch { return null }
}
export function saveSession(s) { sessionStorage.setItem(KEY, JSON.stringify(s)) }
export function clearSession() { sessionStorage.removeItem(KEY) }

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const session = getSession()
  if (session?.token) headers.Authorization = `Bearer ${session.token}`

  let res
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError('Cannot reach the server. Is the back end running?', 0)
  }

  if (res.status === 204) return null
  let data = null
  try { data = await res.json() } catch { /* empty body */ }

  if (!res.ok) {
    if (res.status === 401 && session && path !== '/api/auth/login') {
      clearSession()
      window.location.href = '/login'
    }
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, data?.fieldErrors || {})
  }
  return data
}

export const api = {
  login: (username, password) => request('/api/auth/login', { method: 'POST', body: { username, password } }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  changePassword: (currentPassword, newPassword) =>
    request('/api/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } }),

  apply: (data) => request('/api/loans/apply', { method: 'POST', body: data }),
  registerLoan: (data) => request('/api/loans', { method: 'POST', body: data }),
  listLoans: () => request('/api/loans'),
  myLoans: () => request('/api/loans/mine'),
  applyMine: (data) => request('/api/loans/mine', { method: 'POST', body: data }),
  getLoan: (id) => request(`/api/loans/${id}`),
  loanPayments: (id) => request(`/api/loans/${id}/payments`),
  updateLoan: (id, data) => request(`/api/loans/${id}`, { method: 'PUT', body: data }),
  approveLoan: (id) => request(`/api/loans/${id}/approve`, { method: 'PUT' }),
  rejectLoan: (id) => request(`/api/loans/${id}/reject`, { method: 'PUT' }),
  deleteLoan: (id) => request(`/api/loans/${id}`, { method: 'DELETE' }),

  pay: (loanId, amount) => request('/api/payments', { method: 'POST', body: { loanId, amount } }),

  listClients: () => request('/api/clients'),
  updateClient: (id, data) => request(`/api/clients/${id}`, { method: 'PUT', body: data }),
  dashboard: () => request('/api/dashboard'),
}
