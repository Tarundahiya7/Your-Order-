import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useAdmin } from '../../context/AdminContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { User, Lock, Bell, Moon, Save, Eye, EyeOff } from 'lucide-react'
import { toast } from 'react-toastify'
import clsx from 'clsx'

const TABS = [
  { id: 'profile',       icon: <User size={16} />,  label: 'Profile' },
  { id: 'security',      icon: <Lock size={16} />,  label: 'Security' },
  { id: 'notifications', icon: <Bell size={16} />,  label: 'Notifications' },
  { id: 'appearance',    icon: <Moon size={16} />,  label: 'Appearance' },
]

export default function SettingsPage() {
  usePageTitle('Settings')
  const { user }    = useAuth()
  const { darkMode, toggleDarkMode } = useAdmin()
  const [tab, setTab] = useState('profile')
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' })
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [showPass, setShowPass] = useState({})
  const [notifSettings, setNotifSettings] = useState({
    newRestaurants: true, newUsers: true, highActivity: false, dailyReport: true
  })

  const saveProfile = () => toast.success('Profile updated! (Connect to backend when ready)')
  const savePassword = () => {
    if (passwords.newPass !== passwords.confirm) { toast.error('Passwords do not match'); return }
    if (passwords.newPass.length < 8) { toast.error('Password too short'); return }
    toast.success('Password changed successfully!')
    setPasswords({ current: '', newPass: '', confirm: '' })
  }

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl">
      <div>
        <h1 className="font-display font-bold text-dark text-2xl">Settings</h1>
        <p className="text-gray-400 text-sm mt-0.5">Manage your admin account preferences</p>
      </div>

      <div className="flex gap-5 flex-col lg:flex-row">
        {/* Sidebar tabs */}
        <div className="lg:w-56 space-y-1">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={clsx('w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left',
                tab === t.id
                  ? 'bg-primary/10 text-primary border border-primary/20'
                  : 'text-gray-600 hover:bg-gray-100')}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-2xl shadow-card border border-gray-100 p-6">

          {tab === 'profile' && (
            <div className="space-y-5">
              <h2 className="font-display font-semibold text-dark text-lg">Profile Information</h2>
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-orange-400 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-glow">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-dark">{user?.name}</p>
                  <p className="text-gray-400 text-sm">{user?.email}</p>
                  <span className="badge bg-red-100 text-red-700 text-xs mt-1 inline-block">ADMIN</span>
                </div>
              </div>
              {[
                { key: 'name',  label: 'Full Name',      type: 'text' },
                { key: 'email', label: 'Email Address',  type: 'email' },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className="text-sm font-semibold text-dark block mb-2">{label}</label>
                  <input type={type} value={profile[key]}
                    onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))}
                    className="input-field" />
                </div>
              ))}
              <button onClick={saveProfile} className="btn-primary flex items-center gap-2">
                <Save size={15} /> Save Changes
              </button>
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-5">
              <h2 className="font-display font-semibold text-dark text-lg">Change Password</h2>
              {[
                { key: 'current', label: 'Current Password' },
                { key: 'newPass', label: 'New Password' },
                { key: 'confirm', label: 'Confirm New Password' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="text-sm font-semibold text-dark block mb-2">{label}</label>
                  <div className="relative">
                    <input type={showPass[key] ? 'text' : 'password'}
                      value={passwords[key]}
                      onChange={e => setPasswords(p => ({ ...p, [key]: e.target.value }))}
                      className="input-field pr-10" placeholder="••••••••" />
                    <button type="button" onClick={() => setShowPass(p => ({ ...p, [key]: !p[key] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark">
                      {showPass[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              ))}
              <button onClick={savePassword} className="btn-primary flex items-center gap-2">
                <Lock size={15} /> Update Password
              </button>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-5">
              <h2 className="font-display font-semibold text-dark text-lg">Notification Preferences</h2>
              {[
                { key: 'newRestaurants', label: 'New restaurant submissions', desc: 'Get notified when a new restaurant requests approval' },
                { key: 'newUsers',       label: 'New user registrations',     desc: 'Get notified when new users sign up' },
                { key: 'highActivity',   label: 'High order activity',        desc: 'Alert when order volume spikes significantly' },
                { key: 'dailyReport',    label: 'Daily summary report',       desc: 'Receive daily platform analytics digest' },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-start justify-between py-4 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-dark text-sm">{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                  </div>
                  <button onClick={() => setNotifSettings(p => ({ ...p, [key]: !p[key] }))}
                    className={clsx('w-11 h-6 rounded-full transition-colors relative shrink-0 ml-4',
                      notifSettings[key] ? 'bg-primary' : 'bg-gray-200')}>
                    <div className={clsx('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform',
                      notifSettings[key] ? 'translate-x-6' : 'translate-x-1')} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'appearance' && (
            <div className="space-y-5">
              <h2 className="font-display font-semibold text-dark text-lg">Appearance</h2>
              <div className="flex items-center justify-between py-4 border-b border-gray-50">
                <div>
                  <p className="font-medium text-dark">Dark Mode</p>
                  <p className="text-xs text-gray-400 mt-0.5">Switch between light and dark theme</p>
                </div>
                <button onClick={toggleDarkMode}
                  className={clsx('w-11 h-6 rounded-full transition-colors relative',
                    darkMode ? 'bg-primary' : 'bg-gray-200')}>
                  <div className={clsx('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform',
                    darkMode ? 'translate-x-6' : 'translate-x-1')} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}