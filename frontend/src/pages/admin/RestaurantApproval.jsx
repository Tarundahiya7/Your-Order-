import { useState, useEffect, useCallback } from 'react'
import { adminService } from '../../services/adminService'
import { usePageTitle } from '../../hooks/usePageTitle'
import Modal from '../../components/common/Modal'
import Pagination from '../../components/common/Pagination'
import { CheckCircle, XCircle, Trash2, Eye, MapPin, User, Building2, Clock } from 'lucide-react'
import { toast } from 'react-toastify'
import { formatDate } from '../../utils/helpers'
import clsx from 'clsx'

const FILTERS = [
  { value: '',      label: 'All',      icon: '🏪' },
  { value: 'false', label: 'Pending',  icon: '⏳' },
  { value: 'true',  label: 'Approved', icon: '✅' },
]

function RestaurantCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="h-36 bg-gray-100" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-gray-100 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-3 bg-gray-100 rounded w-2/3" />
        <div className="flex gap-2 mt-4">
          <div className="h-9 bg-gray-100 rounded-xl flex-1" />
          <div className="h-9 bg-gray-100 rounded-xl flex-1" />
        </div>
      </div>
    </div>
  )
}

export default function RestaurantApproval() {
  usePageTitle('Restaurant Approvals')
  const [restaurants, setRestaurants] = useState([])
  const [loading,     setLoading]     = useState(true)
  const [page,        setPage]        = useState(0)
  const [totalPages,  setTotalPages]  = useState(0)
  const [total,       setTotal]       = useState(0)
  const [filter,      setFilter]      = useState('')
  const [selected,    setSelected]    = useState(null)
  const [detailOpen,  setDetailOpen]  = useState(false)
  const [actionLoading, setActionLoading] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, size: 9, ...(filter !== '' && { approved: filter === 'true' }) }
      const { data } = await adminService.getAllRestaurants(params)
      setRestaurants(data.data?.content || [])
      setTotalPages(data.data?.totalPages || 0)
      setTotal(data.data?.totalElements || 0)
    } finally { setLoading(false) }
  }, [page, filter])

  useEffect(() => { load() }, [load])

  const handle = async (id, action) => {
    setActionLoading(id + action)
    try {
      if (action === 'approve') await adminService.approveRestaurant(id)
      else if (action === 'revoke') await adminService.revokeRestaurant(id)
      else { if (!confirm('Delete this restaurant permanently?')) { setActionLoading(null); return }
             await adminService.deleteRestaurant(id) }
      toast.success(`Restaurant ${action}d successfully`)
      load()
    } catch { toast.error('Action failed') }
    finally { setActionLoading(null) }
  }

  const pending  = restaurants.filter(r => !r.approved).length
  const approved = restaurants.filter(r => r.approved).length

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">Restaurants</h1>
          <p className="text-gray-400 text-sm mt-0.5">{total} restaurants on the platform</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl px-3 py-2 text-sm text-yellow-700 font-medium">
            <Clock size={14} /> {pending} Pending
          </div>
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-sm text-green-700 font-medium">
            <CheckCircle size={14} /> {approved} Approved
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => { setFilter(f.value); setPage(0) }}
            className={clsx('flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border',
              filter === f.value
                ? 'bg-primary text-white border-primary shadow-glow'
                : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary')}>
            {f.icon} {f.label}
          </button>
        ))}
      </div>

      {/* Cards grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array(6).fill(0).map((_, i) => <RestaurantCardSkeleton key={i} />)}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Building2 size={48} className="text-gray-200" />
          <p className="font-semibold text-gray-400">No restaurants found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {restaurants.map(r => (
            <div key={r.id}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-card hover:shadow-float hover:-translate-y-1 transition-all duration-300 group">

              {/* Banner */}
              <div className="h-36 bg-gradient-to-br from-primary/10 to-orange-50 relative overflow-hidden">
                {r.logoUrl ? (
                  <img src={r.logoUrl} alt={r.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl">🏪</div>
                )}
                <div className="absolute top-3 right-3">
                  <span className={clsx('badge border text-xs font-semibold backdrop-blur-sm',
                    r.approved
                      ? 'bg-green-100/90 text-green-700 border-green-200'
                      : 'bg-yellow-100/90 text-yellow-700 border-yellow-200')}>
                    {r.approved ? '✅ Approved' : '⏳ Pending'}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-display font-bold text-dark text-lg leading-tight mb-2">{r.name}</h3>

                <div className="space-y-1.5 mb-4">
                  <p className="flex items-center gap-1.5 text-xs text-gray-500">
                    <User size={12} className="text-gray-400 shrink-0" />
                    Owner: {r.ownerId?.slice(0, 20)}...
                  </p>
                  {r.city && (
                    <p className="flex items-center gap-1.5 text-xs text-gray-500">
                      <MapPin size={12} className="text-gray-400 shrink-0" />
                      {r.city}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button onClick={() => { setSelected(r); setDetailOpen(true) }}
                    className="w-9 h-9 rounded-xl bg-gray-50 hover:bg-blue-50 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors border border-gray-200">
                    <Eye size={15} />
                  </button>

                  {!r.approved ? (
                    <button onClick={() => handle(r.id, 'approve')}
                      disabled={actionLoading === r.id + 'approve'}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-50 hover:bg-green-100 text-green-700 font-semibold text-sm rounded-xl transition-colors border border-green-200">
                      {actionLoading === r.id + 'approve'
                        ? <div className="w-4 h-4 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
                        : <><CheckCircle size={14} /> Approve</>}
                    </button>
                  ) : (
                    <button onClick={() => handle(r.id, 'revoke')}
                      disabled={actionLoading === r.id + 'revoke'}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 font-semibold text-sm rounded-xl transition-colors border border-orange-200">
                      {actionLoading === r.id + 'revoke'
                        ? <div className="w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
                        : <><XCircle size={14} /> Revoke</>}
                    </button>
                  )}

                  <button onClick={() => handle(r.id, 'delete')}
                    disabled={!!actionLoading}
                    className="w-9 h-9 rounded-xl bg-gray-50 hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors border border-gray-200">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      {/* Detail modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title="Restaurant Details" size="md">
        {selected && (
          <div className="space-y-5">
            <div className="h-40 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 to-orange-50 flex items-center justify-center text-6xl">
              {selected.logoUrl
                ? <img src={selected.logoUrl} alt={selected.name} className="w-full h-full object-cover" />
                : '🏪'
              }
            </div>
            <div>
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-display font-bold text-dark text-xl">{selected.name}</h3>
                <span className={clsx('badge border', selected.approved
                  ? 'bg-green-100 text-green-700 border-green-200'
                  : 'bg-yellow-100 text-yellow-700 border-yellow-200')}>
                  {selected.approved ? 'Approved' : 'Pending'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Restaurant ID', value: selected.id?.slice(-16) },
                  { label: 'Owner ID',      value: selected.ownerId?.slice(-16) },
                  { label: 'City',          value: selected.city || 'N/A' },
                  { label: 'Cuisine',       value: selected.cuisine || 'N/A' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-1">{label}</p>
                    <p className="font-semibold text-dark text-sm truncate">{value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              {!selected.approved ? (
                <button onClick={() => { handle(selected.id, 'approve'); setDetailOpen(false) }}
                  className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
                  <CheckCircle size={16} /> Approve Restaurant
                </button>
              ) : (
                <button onClick={() => { handle(selected.id, 'revoke'); setDetailOpen(false) }}
                  className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
                  <XCircle size={16} /> Revoke Approval
                </button>
              )}
              <button onClick={() => { handle(selected.id, 'delete'); setDetailOpen(false) }}
                className="py-3 px-5 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-xl transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}