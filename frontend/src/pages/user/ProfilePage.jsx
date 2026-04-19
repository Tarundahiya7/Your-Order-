import { useAuth } from '../../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, ClipboardList, Clock, User } from 'lucide-react'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function ProfilePage() {
  usePageTitle('Profile')
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="card mb-6 text-center py-10">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <h1 className="font-display font-bold text-dark text-2xl">{user?.name}</h1>
        <p className="text-gray-400 mt-1">{user?.email}</p>
        <span className="badge bg-primary/10 text-primary mt-3 inline-block">{user?.role}</span>
      </div>

      <div className="space-y-3">
        {[
          { to: '/orders/current', icon: <Clock size={20} />,        label: 'Active Orders',  sub: 'Track your current orders' },
          { to: '/orders/past',    icon: <ClipboardList size={20} />, label: 'Order History',  sub: 'View all past orders' },
        ].map(({ to, icon, label, sub }) => (
          <Link key={to} to={to} className="card flex items-center gap-4 hover:shadow-float transition-all group">
            <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
              {icon}
            </div>
            <div>
              <p className="font-semibold text-dark">{label}</p>
              <p className="text-sm text-gray-400">{sub}</p>
            </div>
            <span className="ml-auto text-gray-300 group-hover:text-primary transition-colors">›</span>
          </Link>
        ))}

        <button onClick={() => { logout(); navigate('/login') }}
          className="card w-full flex items-center gap-4 hover:border-red-200 hover:bg-red-50 transition-all group text-left">
          <div className="w-11 h-11 bg-red-100 rounded-xl flex items-center justify-center text-error group-hover:bg-error group-hover:text-white transition-all">
            <LogOut size={20} />
          </div>
          <div>
            <p className="font-semibold text-error">Logout</p>
            <p className="text-sm text-gray-400">Sign out of your account</p>
          </div>
        </button>
      </div>
    </div>
  )
}