import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { adminService } from '../../services/adminService'
import { orderService } from '../../services/orderService'
import { useAdmin } from '../../context/AdminContext'
import { formatPrice, formatDate, statusColor } from '../../utils/helpers'
import { usePageTitle } from '../../hooks/usePageTitle'
import { TrendingUp, Users, Building2, ShoppingBag, DollarSign,
         Clock, CheckCircle, ArrowRight, RefreshCw } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import clsx from 'clsx'

// ── Animated counter hook ──────────────────────────────────────────────────
function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!target) return
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target])
  return count
}

function StatCard({ icon, label, value, prefix = '', suffix = '', color, trend, sub }) {
  const numValue = parseFloat(String(value).replace(/[^0-9.]/g, '')) || 0
  const animated = useCountUp(numValue)

  const colors = {
    orange: { bg: 'from-orange-500 to-primary',  light: 'bg-orange-50',  text: 'text-orange-600' },
    blue:   { bg: 'from-blue-500 to-indigo-500',  light: 'bg-blue-50',    text: 'text-blue-600' },
    green:  { bg: 'from-green-500 to-emerald-500',light: 'bg-green-50',   text: 'text-green-600' },
    purple: { bg: 'from-purple-500 to-violet-500',light: 'bg-purple-50',  text: 'text-purple-600' },
    pink:   { bg: 'from-pink-500 to-rose-500',    light: 'bg-pink-50',    text: 'text-pink-600' },
  }
  const c = colors[color] || colors.orange

  return (
    <div className="bg-white rounded-2xl shadow-card p-6 hover:shadow-float hover:-translate-y-1 transition-all duration-300 group cursor-default">
      <div className="flex items-start justify-between mb-4">
        <div className={clsx('w-12 h-12 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br shadow-sm', c.bg)}>
          {icon}
        </div>
        {trend != null && (
          <span className={clsx('badge text-xs font-semibold', trend >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600')}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-3xl font-display font-bold text-dark mb-1">
        {prefix}{typeof value === 'string' && value.includes('.') ? value : animated.toLocaleString()}{suffix}
      </p>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

const STATUS_COLORS = ['#FF6B35','#4CAF50','#1677FF','#FAAD14','#9C27B0','#F44336']

export default function AdminDashboard() {
  usePageTitle('Admin Dashboard')
  const { stats, refreshStats } = useAdmin()
  const [recentOrders, setRecentOrders] = useState([])
  const [refreshing,   setRefreshing]   = useState(false)

  useEffect(() => {
    // Mock recent orders from analytics data
    if (stats) {
      const mockOrders = Object.entries(stats.ordersByStatus || {}).map(([status, count], i) => ({
        id: `ORD-${1000 + i}`,
        status,
        count,
        restaurant: `Restaurant ${i + 1}`,
      }))
      setRecentOrders(mockOrders)
    }
  }, [stats])

  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshStats()
    setTimeout(() => setRefreshing(false), 800)
  }

  // Build chart data
  const orderStatusData = Object.entries(stats?.ordersByStatus || {})
    .map(([name, value]) => ({ name, value }))

  const topRestData = Object.entries(stats?.topRestaurantsByOrders || {})
    .slice(0, 5).map(([name, orders]) => ({ name: name.slice(-10), orders }))

  // Mock revenue trend data
  const revenueTrend = [
    { day: 'Mon', revenue: 1200 }, { day: 'Tue', revenue: 1800 },
    { day: 'Wed', revenue: 1400 }, { day: 'Thu', revenue: 2200 },
    { day: 'Fri', revenue: 2800 }, { day: 'Sat', revenue: 3200 },
    { day: 'Sun', revenue: 2600 },
  ]

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Page header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">Platform Overview</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:border-primary hover:text-primary transition-all shadow-sm">
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard icon={<Users size={22} />}        label="Total Users"        value={stats?.totalUsers ?? 0}             color="blue"   trend={12} />
        <StatCard icon={<Building2 size={22} />}    label="Restaurants"        value={stats?.totalRestaurants ?? 0}       color="purple" trend={5} />
        <StatCard icon={<ShoppingBag size={22} />}  label="Total Orders"       value={stats?.totalOrders ?? 0}            color="orange" trend={8} />
        <StatCard icon={<DollarSign size={22} />}   label="Platform Revenue"   value={formatPrice(stats?.platformRevenue ?? 0)} color="green" trend={15} />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-orange-100 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-orange-100 rounded-xl flex items-center justify-center">
            <Clock className="text-orange-500" size={22} />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-dark">{stats?.pendingApprovals ?? 0}</p>
            <p className="text-sm text-gray-500">Pending Approvals</p>
          </div>
          <Link to="/admin/restaurants" className="ml-auto text-orange-500 hover:text-orange-600">
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-green-100 rounded-xl flex items-center justify-center">
            <CheckCircle className="text-green-500" size={22} />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-dark">{stats?.totalPaidOrders ?? 0}</p>
            <p className="text-sm text-gray-500">Paid Orders</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center">
            <TrendingUp className="text-blue-500" size={22} />
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-dark">
              {formatPrice((stats?.platformRevenue ?? 0) / Math.max(stats?.totalPaidOrders ?? 1, 1))}
            </p>
            <p className="text-sm text-gray-500">Avg Order Value</p>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Revenue trend */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display font-semibold text-dark">Revenue Trend</h2>
              <p className="text-xs text-gray-400 mt-0.5">Last 7 days</p>
            </div>
            <span className="badge bg-green-100 text-green-700 text-xs">↑ 15% this week</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueTrend}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#FF6B35" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 13 }} />
              <Area type="monotone" dataKey="revenue" stroke="#FF6B35" strokeWidth={2.5} fill="url(#revenueGrad)" dot={{ r: 4, fill: '#FF6B35', strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by status pie */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <div className="mb-4">
            <h2 className="font-display font-semibold text-dark">Orders by Status</h2>
            <p className="text-xs text-gray-400 mt-0.5">All time</p>
          </div>
          {orderStatusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={orderStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                    paddingAngle={3} dataKey="value">
                    {orderStatusData.map((_, i) => <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {orderStatusData.slice(0, 4).map((entry, i) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: STATUS_COLORS[i % STATUS_COLORS.length] }} />
                    <span className="text-xs text-gray-600 flex-1 truncate">{entry.name}</span>
                    <span className="text-xs font-bold text-dark">{entry.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-40 flex items-center justify-center text-gray-400 text-sm">No data</div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Top restaurants */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-dark">Top Restaurants</h2>
            <Link to="/admin/restaurants" className="text-xs text-primary hover:underline font-medium">View all</Link>
          </div>
          {topRestData.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No data available</p>
          ) : (
            <div className="space-y-3">
              {topRestData.map((r, i) => {
                const max = topRestData[0]?.orders || 1
                return (
                  <div key={r.name} className="flex items-center gap-3">
                    <span className={clsx('w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0',
                      i === 0 ? 'bg-yellow-100 text-yellow-700'
                      : i === 1 ? 'bg-gray-100 text-gray-600'
                      : 'bg-orange-50 text-orange-500')}>
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-dark truncate">{r.name}</p>
                      <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-primary to-orange-400 rounded-full transition-all duration-700"
                          style={{ width: `${(r.orders / max) * 100}%` }} />
                      </div>
                    </div>
                    <span className="badge bg-primary/10 text-primary text-xs shrink-0">{r.orders}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Activity feed */}
        <div className="bg-white rounded-2xl shadow-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-dark">Recent Activity</h2>
            <span className="badge bg-green-100 text-green-700 text-xs animate-pulse-soft">● Live</span>
          </div>
          <div className="space-y-4">
            {[
              { icon: '🏪', text: 'New restaurant submitted for review',      time: '2m ago',  color: 'bg-orange-50' },
              { icon: '👤', text: 'New user registered as customer',          time: '8m ago',  color: 'bg-blue-50' },
              { icon: '✅', text: 'Restaurant "Spice Garden" was approved',    time: '23m ago', color: 'bg-green-50' },
              { icon: '📦', text: '15 orders placed in the last hour',        time: '1h ago',  color: 'bg-purple-50' },
              { icon: '⭐', text: 'New 5-star review submitted',              time: '2h ago',  color: 'bg-yellow-50' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={clsx('w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0', item.color)}>
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-dark leading-snug">{item.text}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}