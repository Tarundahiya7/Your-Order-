import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { adminService } from '../services/adminService'

const AdminContext = createContext(null)

export function AdminProvider({ children }) {
  const [stats,       setStats]       = useState(null)
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'restaurant', message: 'New restaurant pending approval', time: '2m ago', read: false },
    { id: 2, type: 'user',       message: '3 new users registered today',    time: '15m ago', read: false },
    { id: 3, type: 'order',      message: 'High order activity detected',    time: '1h ago',  read: true },
  ])
  const [darkMode, setDarkMode] = useState(false)

  const unreadCount = notifications.filter(n => !n.read).length

  const markAllRead = useCallback(() => {
    setNotifications(p => p.map(n => ({ ...n, read: true })))
  }, [])

  const markRead = useCallback((id) => {
    setNotifications(p => p.map(n => n.id === id ? { ...n, read: true } : n))
  }, [])

  const refreshStats = useCallback(async () => {
    try {
      const { data } = await adminService.getAnalytics()
      setStats(data.data)
    } catch {}
  }, [])

  useEffect(() => { refreshStats() }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  return (
    <AdminContext.Provider value={{
      stats, notifications, unreadCount, darkMode,
      markAllRead, markRead, refreshStats,
      toggleDarkMode: () => setDarkMode(p => !p)
    }}>
      {children}
    </AdminContext.Provider>
  )
}

export const useAdmin = () => useContext(AdminContext)