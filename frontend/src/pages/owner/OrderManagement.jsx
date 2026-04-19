import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../context/AuthContext'
import { orderService } from '../../services/orderService'
import { adminService } from '../../services/adminService'
import { useWebSocket } from '../../hooks/useWebSocket'
import StatusBadge from '../../components/ui/StatusBadge'
import { formatPrice, formatDate } from '../../utils/helpers'
import { toast } from 'react-toastify'
import { RefreshCw, Filter, Clock, ChefHat, Bell } from 'lucide-react'
import { usePageTitle } from '../../hooks/usePageTitle'
import clsx from 'clsx'

const STATUSES   = ['ALL','PENDING','CONFIRMED','PREPARING','READY','SERVED','CANCELLED']
const NEXT_STATUS = { PENDING: 'CONFIRMED', CONFIRMED: 'PREPARING', PREPARING: 'READY', READY: 'SERVED' }

const STATUS_STYLE = {
  PENDING:   'bg-yellow-50 border-yellow-200',
  CONFIRMED: 'bg-blue-50   border-blue-200',
  PREPARING: 'bg-purple-50 border-purple-200',
  READY:     'bg-green-50  border-green-200',
  SERVED:    'bg-gray-50   border-gray-200',
  CANCELLED: 'bg-red-50    border-red-200',
}

const STATUS_EMOJI = { PENDING: '⏳', CONFIRMED: '✅', PREPARING: '👨‍🍳', READY: '🔔', SERVED: '🍽️', CANCELLED: '❌' }

function OrderCard({ order, onAdvance, onCancel, updating }) {
  const [expanded, setExpanded] = useState(order.status === 'PENDING')

  return (
    <div className={clsx('rounded-2xl border-2 transition-all duration-300 overflow-hidden',
      STATUS_STYLE[order.status] || 'bg-white border-gray-200',
      order.status === 'PENDING' && 'ring-2 ring-orange-300 ring-offset-1')}>

      {/* Header */}
      <div className="px-4 pt-4 pb-3 cursor-pointer" onClick={() => setExpanded(p => !p)}>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{STATUS_EMOJI[order.status]}</span>
            <div>
              <p className="font-bold text-dark text-sm">#{order.id?.slice(-8)}</p>
              <p className="text-gray-400 text-xs">{formatDate(order.placedAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <span className="font-bold text-dark">{formatPrice(order.totalPrice)}</span>
          </div>
        </div>

        {/* Items summary */}
        <div className="flex flex-wrap gap-1.5">
          {order.items?.slice(0, 3).map((item, i) => (
            <span key={i} className="bg-white/60 backdrop-blur-sm text-xs font-medium text-gray-700 px-2 py-0.5 rounded-lg">
              {item.quantity}× {item.itemName}
            </span>
          ))}
          {order.items?.length > 3 && (
            <span className="bg-white/60 text-xs text-gray-500 px-2 py-0.5 rounded-lg">
              +{order.items.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-white/50 pt-3 animate-slide-up">
          {/* All items */}
          <div className="space-y-1.5 mb-3">
            {order.items?.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-gray-700">{item.quantity}× {item.itemName}
                  {item.notes && <span className="text-gray-400 text-xs ml-1">({item.notes})</span>}
                </span>
                <span className="font-medium text-dark">{formatPrice(item.subtotal)}</span>
              </div>
            ))}
          </div>

          {/* Special instructions */}
          {order.specialInstructions && (
            <div className="bg-yellow-100 border border-yellow-300 rounded-xl px-3 py-2 text-sm text-yellow-800 mb-3 flex items-start gap-2">
              <span>📝</span> {order.specialInstructions}
            </div>
          )}

          {/* Order total */}
          <div className="flex justify-between font-bold border-t border-white/50 pt-2 mb-3">
            <span>Total</span>
            <span className="text-dark">{formatPrice(order.totalPrice)}</span>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {NEXT_STATUS[order.status] && (
              <button onClick={() => onAdvance(order)} disabled={updating === order.id}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-dark hover:bg-gray-900 text-white font-bold text-sm rounded-xl transition-colors">
                {updating === order.id
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <>{STATUS_EMOJI[NEXT_STATUS[order.status]]} Mark {NEXT_STATUS[order.status]}</>}
              </button>
            )}
            {['PENDING','CONFIRMED'].includes(order.status) && (
              <button onClick={() => onCancel(order.id)} disabled={updating === order.id}
                className="px-4 py-2.5 bg-red-100 hover:bg-red-200 text-red-700 font-semibold text-sm rounded-xl transition-colors border border-red-200">
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function OrderManagement() {
  usePageTitle('Order Management')
  const { user }     = useAuth()
  const restaurantId = user?.restaurantId

  const [orders,   setOrders]   = useState([])
  const [filter,   setFilter]   = useState('PENDING')
  const [loading,  setLoading]  = useState(true)
  const [updating, setUpdating] = useState(null)
  const [view,     setView]     = useState('grid')  // 'grid' | 'list'

  const load = useCallback(async () => {
    if (!restaurantId) return
    setLoading(true)
    try {
      const params = filter === 'ALL' ? {} : { status: filter }
      const { data } = await orderService.getRestaurantOrders(restaurantId, params)
      setOrders(data.data?.content || [])
    } catch {} finally { setLoading(false) }
  }, [restaurantId, filter])

  useEffect(() => { load() }, [load])

  useWebSocket({
    restaurantId,
    onOrderUpdate: (updated) => {
      setOrders(prev => {
        const exists = prev.find(o => o.id === updated.id)
        if (['SERVED','CANCELLED'].includes(updated.status) && filter !== 'ALL')
          return prev.filter(o => o.id !== updated.id)
        if (exists) return prev.map(o => o.id === updated.id ? updated : o)
        return [updated, ...prev]
      })
      if (updated.status === 'PENDING') {
        toast.info(`🔔 New order #${updated.id?.slice(-6)} received!`)
      }
    }
  })

  const handleAdvance = async (order) => {
    const next = NEXT_STATUS[order.status]
    if (!next) return
    setUpdating(order.id)
    try {
      const { data } = await orderService.updateStatus(restaurantId, order.id, next)
      setOrders(prev => prev.map(o => o.id === order.id ? data.data : o))
      toast.success(`Order #${order.id?.slice(-6)} → ${next}`)
    } catch {} finally { setUpdating(null) }
  }

  const handleCancel = async (orderId) => {
    if (!confirm('Cancel this order?')) return
    setUpdating(orderId)
    try {
      const { data } = await orderService.updateStatus(restaurantId, orderId, 'CANCELLED')
      setOrders(prev => prev.map(o => o.id === orderId ? data.data : o))
      toast.success('Order cancelled')
    } catch {} finally { setUpdating(null) }
  }

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = s === 'ALL' ? orders.length : orders.filter(o => o.status === s).length
    return acc
  }, {})

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">Orders</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {orders.length} orders · Real-time updates active
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full ml-2 animate-pulse-soft" />
          </p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 hover:border-primary hover:text-primary transition-all shadow-sm">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={clsx('flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border shrink-0',
              filter === s
                ? 'bg-dark text-white border-dark shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400')}>
            {s !== 'ALL' && <span>{STATUS_EMOJI[s]}</span>}
            {s}
            {s === 'PENDING' && counts.PENDING > 0 && (
              <span className="w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {counts.PENDING}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Orders grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-36 bg-gray-50 rounded-2xl animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <ChefHat size={48} className="text-gray-200" />
          <p className="font-semibold text-gray-400">No {filter !== 'ALL' ? filter.toLowerCase() : ''} orders</p>
          <p className="text-xs text-gray-300">New orders will appear here in real-time</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {orders.map(order => (
            <OrderCard key={order.id} order={order}
              onAdvance={handleAdvance} onCancel={handleCancel}
              updating={updating} />
          ))}
        </div>
      )}
    </div>
  )
}