import { Outlet } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import DashboardHeader from '../components/layout/DashboardHeader'
import { AdminProvider } from '../context/AdminContext'
import { useState } from 'react'

export default function DashboardLayout({ role }) {
  const [collapsed, setCollapsed] = useState(false)

  const content = (
    <div className="flex min-h-screen bg-background">
      <Sidebar role={role} collapsed={collapsed} onToggle={() => setCollapsed(p => !p)} />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        <DashboardHeader onMenuClick={() => setCollapsed(p => !p)} />
        <main className="flex-1 p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )

  if (role === 'admin') return <AdminProvider>{content}</AdminProvider>
  return content
}