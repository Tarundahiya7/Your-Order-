import { useState, useEffect } from 'react'
import { adminService } from '../../services/adminService'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatPrice } from '../../utils/helpers'
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { TrendingUp, Download } from 'lucide-react'
import clsx from 'clsx'

const COLORS = ['#FF6B35','#4CAF50','#1677FF','#FAAD14','#9C27B0','#F44336','#00BCD4']

const DATE_RANGES = ['7d', '30d', '90d', 'All']

function ChartCard({ title, subtitle, children, action }) {
  return (
    <div className="bg-white rounded-2xl shadow-card p-6 border border-gray-100">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-display font-semibold text-dark">{title}</h2>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white rounded-xl shadow-float border border-gray-100 px-4 py-3 text-sm">
      <p className="font-semibold text-dark mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  usePageTitle('Analytics')
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [range,   setRange]   = useState('30d')

  useEffect(() => {
    adminService.getAnalytics()
      .then(({ data }) => setStats(data.data))
      .finally(() => setLoading(false))
  }, [])

  const orderStatusData = Object.entries(stats?.ordersByStatus || {})
    .map(([name, value]) => ({ name, value }))

  const userRoleData = Object.entries(stats?.usersByRole || {})
    .map(([name, value]) => ({ name: name.replace('_', ' '), value }))

  const topRestData = Object.entries(stats?.topRestaurantsByOrders || {})
    .slice(0, 8).map(([name, orders]) => ({ name: name.length > 12 ? name.slice(-12) : name, orders }))

  // Mock trend data
  const trendData = Array.from({ length: 14 }, (_, i) => ({
    day: `Day ${i + 1}`,
    orders:  Math.floor(Math.random() * 80  + 20),
    revenue: Math.floor(Math.random() * 5000 + 1000),
    users:   Math.floor(Math.random() * 15  + 2),
  }))

  if (loading) return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {Array(4).fill(0).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl shadow-card p-6 h-72 animate-pulse">
          <div className="h-5 bg-gray-100 rounded w-1/3 mb-6" />
          <div className="h-full bg-gray-50 rounded-xl" />
        </div>
      ))}
    </div>
  )

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">Analytics</h1>
          <p className="text-gray-400 text-sm mt-0.5">Platform-wide performance insights</p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_RANGES.map(r => (
            <button key={r} onClick={() => setRange(r)}
              className={clsx('px-4 py-2 rounded-xl text-sm font-medium transition-all border',
                range === r
                  ? 'bg-dark text-white border-dark'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400')}>
              {r}
            </button>
          ))}
          <button className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 hover:border-primary hover:text-primary transition-all">
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users',     value: stats?.totalUsers     ?? 0, color: 'blue',   icon: '👥' },
          { label: 'Restaurants',     value: stats?.totalRestaurants ?? 0, color: 'purple', icon: '🏪' },
          { label: 'Total Orders',    value: stats?.totalOrders    ?? 0, color: 'orange', icon: '📦' },
          { label: 'Platform Revenue',value: formatPrice(stats?.platformRevenue ?? 0), color: 'green', icon: '💰' },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className="bg-white rounded-2xl shadow-card p-4 border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{icon}</span>
            </div>
            <p className="text-xl font-display font-bold text-dark">{value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Orders trend */}
        <ChartCard title="Orders Trend" subtitle="Daily order volume" action={
          <span className="badge bg-primary/10 text-primary text-xs flex items-center gap-1">
            <TrendingUp size={11} /> Live
          </span>
        }>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#FF6B35" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} interval={2} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="orders" name="Orders" stroke="#FF6B35" strokeWidth={2.5}
                fill="url(#ordersGrad)" dot={false} activeDot={{ r: 5, fill: '#FF6B35' }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Orders by status pie */}
        <ChartCard title="Orders by Status" subtitle="All time distribution">
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="55%" height={220}>
              <PieChart>
                <Pie data={orderStatusData} cx="50%" cy="50%"
                  innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {orderStatusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2.5 flex-1">
              {orderStatusData.map((entry, i) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-xs text-gray-600 flex-1 truncate">{entry.name}</span>
                  <span className="text-xs font-bold text-dark">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        {/* Users by role */}
        <ChartCard title="Users by Role" subtitle="Registration distribution">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={userRoleData} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Users" radius={[6,6,0,0]}>
                {userRoleData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Top restaurants */}
        <ChartCard title="Top Restaurants" subtitle="By total orders">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topRestData} barSize={28} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="orders" name="Orders" fill="#FF6B35" radius={[0,6,6,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Revenue + User growth */}
      <ChartCard title="Revenue & User Growth" subtitle="Combined platform performance">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} interval={2} />
            <YAxis yAxisId="left"  tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Line yAxisId="left"  type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#FF6B35" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
            <Line yAxisId="right" type="monotone" dataKey="users"   name="New Users"   stroke="#4CAF50" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}