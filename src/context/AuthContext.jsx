import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

function getStoredUser() {
  try {
    const raw = localStorage.getItem('apikey_token')
    if (!raw) return null
    const payload = JSON.parse(atob(raw.split('.')[1]))
    if (payload.exp * 1000 < Date.now()) { localStorage.removeItem('apikey_token'); return null }
    return { id: payload.id, email: payload.email, name: payload.name, role: payload.role }
  } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser)

  async function login(email, password) {
    try {
      const data = await api.auth.login(email, password)
      localStorage.setItem('apikey_token', data.token)
      setUser(data.user)
      return { success: true }
    } catch (e) {
      return { success: false, error: e.message }
    }
  }

  async function register(name, email, password) {
    try {
      const data = await api.auth.register(name, email, password)
      localStorage.setItem('apikey_token', data.token)
      setUser(data.user)
      return { success: true }
    } catch (e) {
      return { success: false, error: e.message }
    }
  }

  function logout() {
    localStorage.removeItem('apikey_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
