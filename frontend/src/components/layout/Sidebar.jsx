import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingBag, UtensilsCrossed, QrCode,
  Users, Building2, BarChart3, ChevronLeft, ChevronRight,
  LogOut,FileText, Settings
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'

const OWNER_MENU = [
  { to: '/owner',        icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/owner/orders', icon: ShoppingBag,      label: 'Orders' },
  { to: '/owner/menu',   icon: UtensilsCrossed,  label: 'Menu' },
  { to: '/owner/tables', icon: QrCode,           label: 'Tables & QR' },
]

const ADMIN_MENU = [
  { to: '/admin',              icon: LayoutDashboard, label: 'Dashboard',   end: true },
  { to: '/admin/users',        icon: Users,           label: 'Users' },
  { to: '/admin/restaurants',  icon: Building2,       label: 'Restaurants' },
  { to: '/admin/analytics',    icon: BarChart3,       label: 'Analytics' },
  { to: '/admin/reports',      icon: FileText,        label: 'Reports' },      // NEW
  { to: '/admin/settings',     icon: Settings,        label: 'Settings' },     // NEW
]


export default function Sidebar({ role, collapsed, onToggle }) {
  const { user, logout } = useAuth()
  const navigate         = useNavigate()
  const menu             = role === 'admin' ? ADMIN_MENU : OWNER_MENU

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside className={clsx(
      'fixed top-0 left-0 h-screen bg-dark flex flex-col z-40',
      'transition-all duration-300 shadow-2xl',
      collapsed ? 'w-20' : 'w-64'
    )}>
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-dark-lighter shrink-0">
        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shrink-0">
          <span className="text-lg">🍽️</span>
        </div>
        {!collapsed && (
          <div className="ml-3 overflow-hidden">
            <span className="font-display font-bold text-white text-base">YourOrder</span>
            <p className="text-[10px] text-gray-500 capitalize">{role} panel</p>
          </div>
        )}
        <button onClick={onToggle}
          className="ml-auto text-gray-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-dark-lighter">
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-6 px-2 space-y-1 overflow-y-auto">
        {menu.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => clsx('sidebar-item', isActive && 'active')}>
            <Icon size={20} className="shrink-0" />
            {!collapsed && <span className="text-sm">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="p-3 border-t border-dark-lighter">
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl bg-dark-lighter">
            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center shrink-0">
              <span className="text-primary font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-gray-500 text-[11px] truncate">{user?.email}</p>
            </div>
          </div>
        )}
        <button onClick={handleLogout}
          className={clsx('sidebar-item w-full text-error hover:bg-red-900/20 hover:text-error',
            collapsed ? 'justify-center' : '')}>
          <LogOut size={18} />
          {!collapsed && <span className="text-sm">Logout</span>}
        </button>
      </div>
    </aside>
  )
}