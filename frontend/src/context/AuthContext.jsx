import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import axiosInstance from '../services/axiosInstance'
import { toast } from 'react-toastify'

const AuthContext = createContext(null)

const decodeJwt = (token) => {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
  } catch {
    return {}
  }
}

// ── Handles ALL possible response shapes from your backend ────────────────
const extractAuthData = (responseData) => {
  // Shape 1: Direct — { accessToken, user }  ← YOUR BACKEND CURRENTLY RETURNS THIS
  if (responseData?.accessToken) {
    return { accessToken: responseData.accessToken, user: responseData.user }
  }

  // Shape 2: ApiResponse wrapped — { success, data: { accessToken, user } }
  if (responseData?.data?.accessToken) {
    return { accessToken: responseData.data.accessToken, user: responseData.data.user }
  }

  // Shape 3: Double wrapped — { data: { data: { accessToken, user } } }
  if (responseData?.data?.data?.accessToken) {
    return { accessToken: responseData.data.data.accessToken, user: responseData.data.data.user }
  }

  return null
}

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('yo_user')) } catch { return null }
  })
  const [token,   setToken]   = useState(() => localStorage.getItem('yo_token'))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`
      localStorage.setItem('yo_token', token)
    } else {
      delete axiosInstance.defaults.headers.common['Authorization']
      localStorage.removeItem('yo_token')
      localStorage.removeItem('yo_user')
    }
  }, [token])

  const saveSession = useCallback((accessToken, userData) => {
    const claims   = decodeJwt(accessToken)
    const enriched = {
      ...userData,
      restaurantId: claims.restaurantId || userData?.restaurantId || null
    }
    setToken(accessToken)
    setUser(enriched)
    localStorage.setItem('yo_token', accessToken)
    localStorage.setItem('yo_user', JSON.stringify(enriched))
    return enriched
  }, [])

  // ── Login ─────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const response = await axiosInstance.post('/auth/login', { email, password })
      const auth = extractAuthData(response.data)

      if (!auth) throw new Error('Unexpected server response')

      const enriched = saveSession(auth.accessToken, auth.user)
      toast.success(`Welcome back, ${enriched.name}! 👋`)
      return enriched

    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed'
      toast.error(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [saveSession])

  // ── Register ──────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password, role = 'CUSTOMER') => {
    setLoading(true)
    try {
      const response = await axiosInstance.post('/auth/register', {
        name, email, password, role
      })
      const auth = extractAuthData(response.data)

      if (!auth) throw new Error('Unexpected server response')

      const enriched = saveSession(auth.accessToken, auth.user)
      toast.success('Account created! Welcome to YourOrder 🎉')
      return enriched

    } catch (err) {
      const details = err.response?.data?.details
      const message = err.response?.data?.message

      if (details && typeof details === 'object') {
        toast.error(Object.values(details).join('. '))
      } else if (message) {
        toast.error(message)
      } else {
        toast.error(err.message || 'Registration failed')
      }
      throw err
    } finally {
      setLoading(false)
    }
  }, [saveSession])

  // ── Guest login ───────────────────────────────────────────────────────
  const guestLogin = useCallback(async () => {
    try {
      const response = await axiosInstance.post('/auth/guest')
      const auth = extractAuthData(response.data)

      if (!auth) throw new Error('Guest login failed')

      return saveSession(auth.accessToken, auth.user)
    } catch (err) {
      console.error('Guest login failed:', err)
      throw err
    }
  }, [saveSession])

  // ── Refresh user after restaurant creation ────────────────────────────
  const refreshUser = useCallback((newToken, newUserData) => {
    return saveSession(newToken, newUserData)
  }, [saveSession])

  // ── Logout ────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    toast.info('Logged out. See you next time!')
  }, [])

  const isRole = useCallback((roles) => {
    if (!user) return false
    return roles.includes(user.role)
  }, [user])

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      login, register, guestLogin,
      logout, refreshUser, isRole,
      isAuthenticated: !!token
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}