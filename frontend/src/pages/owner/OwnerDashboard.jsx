import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { adminService } from '../../services/adminService'
import { orderService } from '../../services/orderService'
import { formatPrice, formatDate, statusColor } from '../../utils/helpers'
import { usePageTitle } from '../../hooks/usePageTitle'
import { ShoppingBag, TrendingUp, DollarSign, Star,
         Clock, CheckCircle, ChefHat, ArrowRight,
         RefreshCw, Package, AlertCircle } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid,
         Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import StatusBadge from '../../components/ui/StatusBadge'
import clsx from 'clsx'

const NEXT_STATUS = {
  PENDING:   'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'READY',
  READY:     'SERVED',
}

const STATUS_ICONS = {
  PENDING:   '⏳',
  CONFIRMED: '✅',
  PREPARING: '👨‍🍳',
  READY:     '🔔',
  SERVED:    '🍽️',
}

function MiniStatCard({ icon, label, value, color, to }) {
  const colors = {
    orange: 'from-orange-500 to-primary',
    green:  'from-green-500 to-emerald-500',
    blue:   'from-blue-500 to-indigo-500',
    purple: 'from-purple-500 to-violet-500',
  }
  const card = (
    <div className="bg-white rounded-2xl shadow-card p-5 hover:shadow-float hover:-translate-y-1 transition-all duration-300 border border-gray-100 group cursor-default">
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white mb-3 shadow-sm group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <p className="text-2xl font-display font-bold text-dark">{value}</p>
      <p className="text-xs text-gray-500 font-medium mt-0.5">{label}</p>
    </div>
  )
  return to ? <Link to={to}>{card}</Link> : card
}

export default function OwnerDashboard() {
  usePageTitle('Owner Dashboard')
  const { user } = useAuth()
  const restaurantId = user?.restaurantId

  const [revenue,     setRevenue]     = useState(null)
  const [liveOrders,  setLiveOrders]  = useState([])
  const [restaurant,  setRestaurant]  = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [refreshing,  setRefreshing]  = useState(false)
  const [updating,    setUpdating]    = useState(null)

  // Mocked weekly chart data
  const weeklyData = [
    { day: 'Mon', orders: 12, revenue: 2400 },
    { day: 'Tue', orders: 19, revenue: 3800 },
    { day: 'Wed', orders: 15, revenue: 3000 },
    { day: 'Thu', orders: 24, revenue: 4800 },
    { day: 'Fri', orders: 32, revenue: 6400 },
    { day: 'Sat', orders: 41, revenue: 8200 },
    { day: 'Sun', orders: 28, revenue: 5600 },
  ]

  const load = async () => {
    if (!restaurantId) { setLoading(false); return }
    try {
      const [revRes, liveRes, restRes] = await Promise.allSettled([
        adminService.getTodayRevenue(restaurantId),
        adminService.getLiveOrders(restaurantId),
        import('../../services/axiosInstance').then(m => m.default.get('/restaurants/my')),
      ])
      if (revRes.status  === 'fulfilled') setRevenue(revRes.value.data.data)
      if (liveRes.status === 'fulfilled') setLiveOrders(liveRes.value.data.data?.content || [])
      if (restRes.status === 'fulfilled') setRestaurant(restRes.value.data.data)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [restaurantId])

  const handleRefresh = async () => {
    setRefreshing(true)
    await load()
    setTimeout(() => setRefreshing(false), 600)
  }

  const advanceOrder = async (order) => {
    const next = NEXT_STATUS[order.status]
    if (!next) return
    setUpdating(order.id)
    try {
      await orderService.updateStatus(restaurantId, order.id, next)
      setLiveOrders(prev => prev.map(o =>
        o.id === order.id ? { ...o, status: next } : o
      ))
    } catch {} finally { setUpdating(null) }
  }

  const pendingCount  = liveOrders.filter(o => o.status === 'PENDING').length
  const preparingCount= liveOrders.filter(o => ['CONFIRMED','PREPARING'].includes(o.status)).length
  const readyCount    = liveOrders.filter(o => o.status === 'READY').length

  if (!restaurantId) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertCircle className="text-orange-400" size={48} />
        <p className="font-semibold text-dark">No restaurant linked to your account</p>
        <Link to="/owner/create-restaurant" className="btn-primary">Set up restaurant</Link>
      </div>
    )
  }

  return (
    <div className="space-y-5 animate-fade-in">

      {/* ── Welcome header ─────────────────────────────────────────────── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">
            {restaurant ? `🏪 ${restaurant.name}` : 'Dashboard'}
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">
            Welcome back, {user?.name} 👋 •{' '}
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {restaurant && !restaurant.approved && (
            <span className="badge bg-yellow-100 text-yellow-700 border border-yellow-200 animate-pulse-soft text-xs">
              ⏳ Pending admin approval
            </span>
          )}
          {restaurant?.approved && (
            <span className="badge bg-green-100 text-green-700 border border-green-200 text-xs">
              ✅ Restaurant Active
            </span>
          )}
          <button onClick={handleRefresh} disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 hover:border-primary hover:text-primary transition-all shadow-sm">
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Live order alerts ──────────────────────────────────────────── */}
      {pendingCount > 0 && (
        <div className="bg-gradient-to-r from-orange-500 to-primary rounded-2xl p-4 flex items-center gap-4 text-white animate-fade-in shadow-glow">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl shrink-0 animate-pulse-soft">
            🔔
          </div>
          <div className="flex-1">
            <p className="font-bold">{pendingCount} new order{pendingCount > 1 ? 's' : ''} waiting!</p>
            <p className="text-white/80 text-sm">Confirm quickly for the best customer experience</p>
          </div>
          <Link to="/owner/orders" className="bg-white text-primary font-bold text-sm px-4 py-2 rounded-xl hover:bg-gray-50 transition-colors shrink-0">
            View Orders
          </Link>
        </div>
      )}

      {/* ── Stat cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStatCard icon={<ShoppingBag size={20} />} label="Orders Today"    value={revenue?.totalOrders  ?? 0}                    color="orange" to="/owner/orders" />
        <MiniStatCard icon={<DollarSign size={20} />}  label="Revenue Today"   value={formatPrice(revenue?.totalRevenue ?? 0)}        color="green" />
        <MiniStatCard icon={<Package size={20} />}     label="Paid Orders"     value={revenue?.paidOrders   ?? 0}                    color="blue" />
        <MiniStatCard icon={<TrendingUp size={20} />}  label="Avg Order Value" value={formatPrice(revenue?.averageOrderValue ?? 0)}  color="purple" />
      </div>

      {/* ── Live kitchen status ────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'New Orders',  count: pendingCount,   color: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-700', icon: '⏳' },
          { label: 'In Kitchen',  count: preparingCount, color: 'bg-blue-50   border-blue-200',   text: 'text-blue-700',   icon: '👨‍🍳' },
          { label: 'Ready',       count: readyCount,     color: 'bg-green-50  border-green-200',  text: 'text-green-700',  icon: '🔔' },
        ].map(s => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4 text-center`}>
            <span className="text-2xl block mb-1">{s.icon}</span>
            <p className={`text-3xl font-display font-bold ${s.text}`}>{s.count}</p>
            <p className={`text-xs font-medium ${s.text} opacity-70`}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── Charts row ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Weekly revenue */}
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-dark">Weekly Revenue</h2>
              <p className="text-xs text-gray-400">This week's performance</p>
            </div>
            <span className="badge bg-green-100 text-green-700 text-xs">↑ 18% vs last week</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="ownerRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#FF6B35" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#FF6B35" strokeWidth={2.5} fill="url(#ownerRevGrad)" dot={false} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Daily orders bar */}
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-dark">Daily Orders</h2>
              <p className="text-xs text-gray-400">Orders per day this week</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F5" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
              <Bar dataKey="orders" fill="#4CAF50" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Live orders feed ───────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ChefHat className="text-primary" size={20} />
            <h2 className="font-display font-semibold text-dark">Live Orders</h2>
            {liveOrders.length > 0 && (
              <span className="badge bg-primary/10 text-primary text-xs animate-pulse-soft">
                {liveOrders.length} active
              </span>
            )}
          </div>
          <Link to="/owner/orders" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
            All Orders <ArrowRight size={12} />
          </Link>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-20 bg-gray-50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : liveOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <CheckCircle className="text-gray-200" size={48} />
            <p className="font-semibold text-gray-400">No active orders right now</p>
            <p className="text-xs text-gray-300">New orders will appear here automatically</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {liveOrders.slice(0, 6).map(order => (
              <div key={order.id}
                className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/80 transition-colors">

                {/* Status icon */}
                <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0',
                  order.status === 'PENDING'   ? 'bg-yellow-100' :
                  order.status === 'CONFIRMED' ? 'bg-blue-100' :
                  order.status === 'PREPARING' ? 'bg-purple-100' :
                  order.status === 'READY'     ? 'bg-green-100' : 'bg-gray-100')}>
                  {STATUS_ICONS[order.status]}
                </div>

                {/* Order info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-semibold text-dark text-sm">#{order.id?.slice(-6)}</p>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-gray-400 truncate">
                    {order.items?.map(i => `${i.quantity}× ${i.itemName}`).join(', ')}
                  </p>
                </div>

                {/* Price */}
                <div className="text-right shrink-0">
                  <p className="font-bold text-dark text-sm">{formatPrice(order.totalPrice)}</p>
                  <p className="text-xs text-gray-400">{formatDate(order.placedAt)}</p>
                </div>

                {/* Action */}
                {NEXT_STATUS[order.status] && (
                  <button onClick={() => advanceOrder(order)}
                    disabled={updating === order.id}
                    className="shrink-0 px-3 py-1.5 bg-primary/10 hover:bg-primary hover:text-white text-primary text-xs font-bold rounded-xl transition-all border border-primary/20 hover:border-primary">
                    {updating === order.id
                      ? <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      : `→ ${NEXT_STATUS[order.status]}`}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Top items today ─────────────────────────────────────────────── */}
      {revenue?.topItems && Object.keys(revenue.topItems).length > 0 && (
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
          <h2 className="font-display font-semibold text-dark mb-4">🏆 Top Items Today</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(revenue.topItems).slice(0, 6).map(([name, qty], i) => (
              <div key={name} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <span className={clsx('w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0',
                  i === 0 ? 'bg-yellow-100 text-yellow-700'
                  : i === 1 ? 'bg-gray-200 text-gray-600'
                  : 'bg-orange-100 text-orange-600')}>
                  {i + 1}
                </span>
                <span className="flex-1 text-sm font-medium text-dark truncate">{name}</span>
                <span className="badge bg-primary/10 text-primary text-xs">{qty} sold</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Quick actions ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/owner/orders', icon: '📋', label: 'Manage Orders',  color: 'hover:border-orange-300 hover:bg-orange-50' },
          { to: '/owner/menu',   icon: '🍽️', label: 'Edit Menu',      color: 'hover:border-green-300  hover:bg-green-50' },
          { to: '/owner/tables', icon: '📱', label: 'QR Code',        color: 'hover:border-blue-300   hover:bg-blue-50' },
          { to: '/owner',        icon: '📊', label: 'Analytics',      color: 'hover:border-purple-300 hover:bg-purple-50' },
        ].map(a => (
          <Link key={a.to} to={a.to}
            className={`bg-white border border-gray-200 rounded-2xl p-4 text-center hover:-translate-y-1 transition-all duration-300 shadow-sm ${a.color}`}>
            <span className="text-3xl block mb-2">{a.icon}</span>
            <span className="text-sm font-semibold text-dark">{a.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}