// client/src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import {
  clearSession,
  getSavedUser,
  getToken,
  request,
  saveSession,
} from '../api/client.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getToken())
  const [user, setUser] = useState(() => getSavedUser())

  async function login(email, password) {
    const data = await request('/auth/login', {
      method: 'POST',
      body: { email, password },
    })

    saveSession(data.token, data.user)
    setToken(data.token)
    setUser(data.user)

    return data.user
  }

  async function register(email, password) {
    await request('/auth/register', {
      method: 'POST',
      body: { email, password },
    })

    return login(email, password)
  }

  function logout() {
    clearSession()
    setToken(null)
    setUser(null)
  }

  useEffect(() => {
    function handleExpired() {
      setToken(null)
      setUser(null)
    }

    function handleStorage() {
      setToken(getToken())
      setUser(getSavedUser())
    }

    window.addEventListener('auth:expired', handleExpired)
    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener('auth:expired', handleExpired)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token?.trim()),
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  }

  return context
}