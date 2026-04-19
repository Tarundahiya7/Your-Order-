import { useState, useEffect } from 'react'
import { orderService } from '../../services/orderService'
import { useAuth } from '../../context/AuthContext'
import { useWebSocket } from '../../hooks/useWebSocket'
import StatusBadge from '../../components/ui/StatusBadge'
import EmptyState from '../../components/common/EmptyState'
import { PageSpinner } from '../../components/common/Spinner'
import { formatPrice, formatDate } from '../../utils/helpers'
import { toast } from 'react-toastify'
import { usePageTitle } from '../../hooks/usePageTitle'

const STATUS_STEPS = ['PENDING','CONFIRMED','PREPARING','READY','SERVED']

function OrderTimeline({ status }) {
  const current = STATUS_STEPS.indexOf(status)
  if (status === 'CANCELLED') return (
    <div className="flex items-center gap-2 mt-3">
      <span className="badge bg-red-100 text-red-600 border border-red-200 text-xs">❌ Order Cancelled</span>
    </div>
  )
  return (
    <div className="flex items-center mt-4 overflow-x-auto">
      {STATUS_STEPS.map((s, i) => (
        <div key={s} className="flex items-center">
          <div className="flex flex-col items-center gap-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
              ${i < current ? 'bg-success border-success text-white'
              : i === current ? 'bg-primary border-primary text-white shadow-glow animate-pulse-soft'
              : 'bg-white border-gray-200 text-gray-400'}`}>
              {i < current ? '✓' : i + 1}
            </div>
            <span className={`text-[10px] font-medium whitespace-nowrap ${i === current ? 'text-primary' : 'text-gray-400'}`}>
              {s}
            </span>
          </div>
          {i < STATUS_STEPS.length - 1 && (
            <div className={`h-0.5 w-8 sm:w-12 mx-1 mb-4 transition-all ${i < current ? 'bg-success' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function CurrentOrders() {
  usePageTitle('Current Orders')
  const { user } = useAuth()
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderService.getMyOrders({ size: 20 })
      .then(({ data }) => {
        const active = data.data.content.filter(o =>
          !['SERVED','CANCELLED'].includes(o.status))
        setOrders(active)
      })
      .finally(() => setLoading(false))
  }, [])

  // Listen for real-time updates
  const firstOrder = orders[0]
  useWebSocket({
    orderId: firstOrder?.id,
    onOrderUpdate: (updated) => {
      setOrders(prev => prev.map(o => o.id === updated.id ? updated : o))
      toast.info(`Order status: ${updated.status} ${updated.status === 'READY' ? '🔔' : ''}`)
    }
  })

  if (loading) return <PageSpinner />

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-xl">⏳</div>
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">Active Orders</h1>
          <p className="text-gray-400 text-sm">Live tracking of your current orders</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyState icon="🍽️" title="No active orders"
          subtitle="Your orders will appear here once placed"
          action={<a href="/" className="btn-primary">Browse restaurants</a>} />
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="card border border-gray-100 animate-slide-up">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-display font-semibold text-dark">Order #{order.id.slice(-8)}</p>
                  <p className="text-gray-400 text-xs mt-0.5">Table {order.tableId} · {formatDate(order.placedAt)}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="space-y-1.5 mb-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.quantity}× {item.itemName}</span>
                    <span className="font-medium text-dark">{formatPrice(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-gray-100 mb-4">
                <span className="text-sm text-gray-500">Total</span>
                <span className="font-display font-bold text-dark text-lg">{formatPrice(order.totalPrice)}</span>
              </div>

              <OrderTimeline status={order.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}