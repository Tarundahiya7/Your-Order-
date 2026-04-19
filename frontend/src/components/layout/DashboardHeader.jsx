import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Menu, Bell, Sun, Moon, LogOut, User, Settings, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useAdmin } from '../../context/AdminContext'
import clsx from 'clsx'

const BREADCRUMBS = {
  '/admin':              ['Dashboard'],
  '/admin/users':        ['Dashboard', 'Users'],
  '/admin/restaurants':  ['Dashboard', 'Restaurants'],
  '/admin/analytics':    ['Dashboard', 'Analytics'],
  '/admin/reports':      ['Dashboard', 'Reports'],
  '/admin/settings':     ['Dashboard', 'Settings'],
  '/owner':              ['Dashboard'],
  '/owner/orders':       ['Dashboard', 'Orders'],
  '/owner/menu':         ['Dashboard', 'Menu'],
  '/owner/tables':       ['Dashboard', 'QR Code'],
}

export default function DashboardHeader({ onMenuClick }) {
  const { user, logout }                   = useAuth()
  const adminCtx                            = useAdmin?.() || {}
  const { notifications = [], unreadCount = 0, markAllRead, markRead, darkMode, toggleDarkMode } = adminCtx

  const [notifOpen,   setNotifOpen]   = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate  = useNavigate()
  const location  = useLocation()
  const notifRef  = useRef(null)
  const profileRef= useRef(null)

  const breadcrumbs = BREADCRUMBS[location.pathname] || ['Dashboard']

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => { logout(); navigate('/login') }

  const notifIcons = { restaurant: '🏪', user: '👤', order: '📦' }

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center px-6 gap-4 sticky top-0 z-30 shadow-sm">

      {/* Menu toggle */}
      <button onClick={onMenuClick} className="btn-ghost p-2 -ml-2 hover:bg-gray-100 rounded-xl">
        <Menu size={20} />
      </button>

      {/* Breadcrumbs */}
      <nav className="hidden sm:flex items-center gap-1.5 text-sm">
        {breadcrumbs.map((crumb, i) => (
          <div key={crumb} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={13} className="text-gray-300" />}
            <span className={i === breadcrumbs.length - 1
              ? 'font-semibold text-dark'
              : 'text-gray-400 hover:text-dark cursor-pointer transition-colors'}>
              {crumb}
            </span>
          </div>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">

        {/* Dark mode toggle */}
        {toggleDarkMode && (
          <button onClick={toggleDarkMode}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-500">
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}

        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button onClick={() => { setNotifOpen(p => !p); setProfileOpen(false) }}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-colors">
            <Bell size={18} className="text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse-soft">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-float border border-gray-100 animate-fade-in overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
                <span className="font-semibold text-dark text-sm">Notifications</span>
                {unreadCount > 0 && (
                  <button onClick={markAllRead}
                    className="text-xs text-primary hover:underline font-medium">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm py-8">No notifications</p>
                ) : notifications.map(n => (
                  <div key={n.id} onClick={() => markRead(n.id)}
                    className={clsx(
                      'flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0',
                      !n.read && 'bg-primary/5'
                    )}>
                    <span className="text-xl shrink-0 mt-0.5">{notifIcons[n.type] || '🔔'}</span>
                    <div className="flex-1 min-w-0">
                      <p className={clsx('text-sm leading-snug', !n.read ? 'font-semibold text-dark' : 'text-gray-600')}>
                        {n.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                    </div>
                    {!n.read && <div className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1.5" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button onClick={() => { setProfileOpen(p => !p); setNotifOpen(false) }}
            className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-gray-100 transition-colors">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-orange-400 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-dark leading-none">{user?.name}</p>
              <p className="text-[11px] text-gray-400 mt-0.5 leading-none">{user?.role}</p>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-float border border-gray-100 py-2 animate-fade-in z-50">
              <div className="px-4 py-3 border-b border-gray-50">
                <p className="font-semibold text-dark text-sm">{user?.name}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
              {[
                { icon: <User size={15} />,     label: 'Profile',  to: '/admin/settings' },
                { icon: <Settings size={15} />, label: 'Settings', to: '/admin/settings' },
              ].map(({ icon, label, to }) => (
                <Link key={label} to={to} onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors">
                  {icon} {label}
                </Link>
              ))}
              <div className="border-t border-gray-50 mt-1 pt-1">
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-error hover:bg-red-50 transition-colors">
                  <LogOut size={15} /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}