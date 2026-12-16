import { createContext, useContext, useState } from 'react'
import { api, clearSession, getSession, saveSession } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getSession())

  async function login(username, password) {
    const data = await api.login(username, password)
    saveSession(data)
    setSession(data)
    return data
  }

  async function logout() {
    try { await api.logout() } catch { /* token may already be expired */ }
    clearSession()
    setSession(null)
  }

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
