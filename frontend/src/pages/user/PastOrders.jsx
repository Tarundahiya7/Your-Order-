import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { orderService } from '../../services/orderService'
import StatusBadge from '../../components/ui/StatusBadge'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import { PageSpinner } from '../../components/common/Spinner'
import { formatPrice, formatDate } from '../../utils/helpers'
import { FileText, Star, ChevronDown, ChevronUp } from 'lucide-react'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function PastOrders() {
  usePageTitle('Order History')
  const [orders,     setOrders]     = useState([])
  const [loading,    setLoading]    = useState(true)
  const [page,       setPage]       = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [expanded,   setExpanded]   = useState(null)

  useEffect(() => {
    orderService.getMyOrders({ page, size: 10 })
      .then(({ data }) => {
        const past = data.data.content.filter(o => ['SERVED','CANCELLED'].includes(o.status))
        setOrders(past)
        setTotalPages(data.data.totalPages)
      })
      .finally(() => setLoading(false))
  }, [page])

  if (loading) return <PageSpinner />

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-xl">📋</div>
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">Order History</h1>
          <p className="text-gray-400 text-sm">All your past orders</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyState icon="📋" title="No order history" subtitle="Your past orders will appear here" />
      ) : (
        <>
          <div className="space-y-3">
            {orders.map(order => (
              <div key={order.id} className="card border border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-dark">#{order.id.slice(-8)}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{formatDate(order.placedAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={order.status} />
                    <button onClick={() => setExpanded(p => p === order.id ? null : order.id)}
                      className="btn-ghost p-1.5">
                      {expanded === order.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {expanded === order.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100 animate-slide-up">
                    <div className="space-y-2 mb-4">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-gray-600">{item.quantity}× {item.itemName}</span>
                          <span className="font-medium">{formatPrice(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between font-semibold border-t pt-3 mb-4">
                      <span>Total</span>
                      <span className="text-primary">{formatPrice(order.totalPrice)}</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Link to={`/invoice/${order.restaurantId}/${order.id}`}
                        className="btn-outline text-sm px-4 py-2 flex items-center gap-1.5">
                        <FileText size={14} /> Invoice
                      </Link>
                      {order.status === 'SERVED' && (
                        <Link to={`/review/${order.id}`}
                          className="btn-primary text-sm px-4 py-2 flex items-center gap-1.5">
                          <Star size={14} /> Leave Review
                        </Link>
                      )}
                    </div>
                  </div>
                )}

                {expanded !== order.id && (
                  <div className="mt-3 flex justify-between items-center">
                    <span className="text-sm text-gray-400">{order.items.length} items</span>
                    <span className="font-bold text-dark">{formatPrice(order.totalPrice)}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  )
}