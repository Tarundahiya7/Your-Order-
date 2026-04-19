import { useState } from 'react'
import { adminService } from '../../services/adminService'
import { usePageTitle } from '../../hooks/usePageTitle'
import { Download, FileText, Users, Building2, ShoppingBag } from 'lucide-react'
import { toast } from 'react-toastify'
import { formatDate } from '../../utils/helpers'

const REPORTS = [
  { id: 'users',       icon: <Users size={22} />,      title: 'Users Report',       desc: 'All registered users with roles and status',      color: 'blue' },
  { id: 'restaurants', icon: <Building2 size={22} />,   title: 'Restaurants Report', desc: 'All restaurants with approval status',            color: 'purple' },
  { id: 'orders',      icon: <ShoppingBag size={22} />, title: 'Orders Report',      desc: 'All orders with status and payment information',  color: 'orange' },
  { id: 'analytics',   icon: <FileText size={22} />,    title: 'Analytics Report',   desc: 'Platform-wide statistics and performance data',   color: 'green' },
]

const COLOR_MAP = {
  blue:   'from-blue-500 to-indigo-500',
  purple: 'from-purple-500 to-violet-500',
  orange: 'from-orange-500 to-primary',
  green:  'from-green-500 to-emerald-500',
}

export default function ReportsPage() {
  usePageTitle('Reports')
  const [generating, setGenerating] = useState(null)
  const [logs] = useState([
    { action: 'Restaurant "Spice Garden" approved', time: new Date(Date.now() - 3600000).toISOString(), admin: 'Admin' },
    { action: 'User blocked: suspicious activity',  time: new Date(Date.now() - 7200000).toISOString(), admin: 'Admin' },
    { action: 'Restaurant "Pizza Hub" approved',    time: new Date(Date.now() - 86400000).toISOString(), admin: 'Admin' },
    { action: 'Analytics report exported',          time: new Date(Date.now() - 172800000).toISOString(), admin: 'Admin' },
  ])

  const generateCSV = async (reportId) => {
    setGenerating(reportId)
    try {
      let data = []
      let filename = `${reportId}_report_${new Date().toISOString().split('T')[0]}.csv`

      if (reportId === 'users') {
        const res = await adminService.getAllUsers({ page: 0, size: 1000 })
        data = res.data?.data?.content || []
        const csv = ['Name,Email,Role,Status,Joined',
          ...data.map(u => `${u.name},${u.email},${u.role},${u.isVerified ? 'Active' : 'Blocked'},${formatDate(u.createdAt)}`)
        ].join('\n')
        downloadCSV(csv, filename)

      } else if (reportId === 'restaurants') {
        const res = await adminService.getAllRestaurants({ page: 0, size: 1000 })
        data = res.data?.data?.content || []
        const csv = ['Name,Owner,City,Status',
          ...data.map(r => `${r.name},${r.ownerId},${r.city || 'N/A'},${r.approved ? 'Approved' : 'Pending'}`)
        ].join('\n')
        downloadCSV(csv, filename)

      } else if (reportId === 'analytics') {
        const res = await adminService.getAnalytics()
        const s = res.data?.data || {}
        const csv = [
          'Metric,Value',
          `Total Users,${s.totalUsers}`,
          `Total Restaurants,${s.totalRestaurants}`,
          `Pending Approvals,${s.pendingApprovals}`,
          `Total Orders,${s.totalOrders}`,
          `Paid Orders,${s.totalPaidOrders}`,
          `Platform Revenue,${s.platformRevenue}`,
        ].join('\n')
        downloadCSV(csv, filename)
      } else {
        toast.info('Orders export coming soon')
        return
      }

      toast.success(`${reportId} report downloaded!`)
    } catch { toast.error('Export failed') }
    finally { setGenerating(null) }
  }

  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-dark text-2xl">Reports</h1>
        <p className="text-gray-400 text-sm mt-0.5">Export platform data and view activity logs</p>
      </div>

      {/* Export cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {REPORTS.map(r => (
          <div key={r.id}
            className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 hover:shadow-float hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${COLOR_MAP[r.color]} flex items-center justify-center text-white shadow-sm shrink-0`}>
                {r.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-dark">{r.title}</h3>
                <p className="text-sm text-gray-400 mt-0.5">{r.desc}</p>
              </div>
            </div>
            <button onClick={() => generateCSV(r.id)} disabled={generating === r.id}
              className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 bg-gray-50 hover:bg-primary/5 border border-gray-200 hover:border-primary text-gray-600 hover:text-primary rounded-xl text-sm font-medium transition-all">
              {generating === r.id
                ? <><div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" /> Generating...</>
                : <><Download size={15} /> Export CSV</>}
            </button>
          </div>
        ))}
      </div>

      {/* Activity log */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-6">
        <h2 className="font-display font-semibold text-dark mb-5">Admin Activity Log</h2>
        <div className="space-y-3">
          {logs.map((log, i) => (
            <div key={i} className="flex items-start gap-4 py-3 border-b border-gray-50 last:border-0">
              <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0 text-sm font-bold">
                {log.admin[0]}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-dark">{log.action}</p>
                <p className="text-xs text-gray-400 mt-0.5">by {log.admin} · {formatDate(log.time)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}