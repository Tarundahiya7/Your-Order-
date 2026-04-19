import { useState, useEffect, useCallback } from 'react'
import { adminService } from '../../services/adminService'
import { formatDate } from '../../utils/helpers'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useDebounce } from '../../hooks/useDebounce'
import Modal from '../../components/common/Modal'
import Pagination from '../../components/common/Pagination'
import { Search, Shield, ShieldOff, Trash2, Eye, Filter, Users, UserCheck, UserX } from 'lucide-react'
import { toast } from 'react-toastify'
import clsx from 'clsx'

const ROLE_FILTERS = ['ALL', 'CUSTOMER', 'RESTAURANT_OWNER', 'ADMIN']

const ROLE_STYLES = {
  CUSTOMER:         'bg-blue-100   text-blue-700   border-blue-200',
  RESTAURANT_OWNER: 'bg-purple-100 text-purple-700 border-purple-200',
  ADMIN:            'bg-red-100    text-red-700    border-red-200',
}

function SkeletonRow() {
  return (
    <tr>
      {[1,2,3,4,5].map(i => (
        <td key={i} className="px-5 py-4">
          <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: `${60 + i * 10}%` }} />
        </td>
      ))}
    </tr>
  )
}

export default function UserManagement() {
  usePageTitle('User Management')
  const [users,      setUsers]      = useState([])
  const [loading,    setLoading]    = useState(true)
  const [page,       setPage]       = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [total,      setTotal]      = useState(0)
  const [search,     setSearch]     = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [selected,   setSelected]   = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState(null)

  const dSearch = useDebounce(search, 400)

  const load = useCallback(async (p = 0) => {
    setLoading(true)
    try {
      const { data } = await adminService.getAllUsers({ page: p, size: 12 })
      let content = data.data?.content || []

      // Client-side filter by role and search
      if (roleFilter !== 'ALL') content = content.filter(u => u.role === roleFilter)
      if (dSearch) content = content.filter(u =>
        u.name?.toLowerCase().includes(dSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(dSearch.toLowerCase()))

      setUsers(content)
      setTotalPages(data.data?.totalPages || 0)
      setTotal(data.data?.totalElements || 0)
    } finally { setLoading(false) }
  }, [roleFilter, dSearch])

  useEffect(() => { load(page) }, [page, roleFilter, dSearch])

  const handleBlock = async (user) => {
    setActionLoading(user.id)
    try {
      if (!user.isVerified) await adminService.unblockUser(user.id)
      else                  await adminService.blockUser(user.id)
      toast.success(`User ${!user.isVerified ? 'unblocked' : 'blocked'} successfully`)
      load(page)
    } catch { toast.error('Action failed') }
    finally { setActionLoading(null) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Permanently delete this user? This cannot be undone.')) return
    setActionLoading(id)
    try {
      await adminService.deleteUser(id)
      toast.success('User deleted')
      load(page)
    } catch {} finally { setActionLoading(null) }
  }

  const openDetail = (user) => { setSelected(user); setDetailOpen(true) }

  // Summary counts
  const activeCount  = users.filter(u => u.isVerified).length
  const blockedCount = users.filter(u => !u.isVerified).length

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">User Management</h1>
          <p className="text-gray-400 text-sm mt-0.5">{total} total users on the platform</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 shadow-sm">
            <UserCheck size={14} className="text-green-500" /> {activeCount} Active
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 shadow-sm">
            <UserX size={14} className="text-red-400" /> {blockedCount} Blocked
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" placeholder="Search by name or email..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="input-field pl-9 py-2.5 text-sm" />
        </div>
        <div className="flex gap-2">
          {ROLE_FILTERS.map(r => (
            <button key={r} onClick={() => { setRoleFilter(r); setPage(0) }}
              className={clsx('px-4 py-2.5 rounded-xl text-sm font-medium transition-all border whitespace-nowrap',
                roleFilter === r
                  ? 'bg-primary text-white border-primary shadow-glow'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary')}>
              {r === 'ALL' ? 'All Roles' : r.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? Array(6).fill(0).map((_, i) => <SkeletonRow key={i} />)
                : users.length === 0
                  ? (
                    <tr>
                      <td colSpan={5} className="text-center py-16 text-gray-400">
                        <Users size={40} className="mx-auto mb-3 opacity-30" />
                        <p className="font-medium">No users found</p>
                        <p className="text-xs mt-1">Try adjusting your filters</p>
                      </td>
                    </tr>
                  )
                  : users.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50/80 transition-colors group">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-primary/20 to-orange-100 rounded-full flex items-center justify-center font-bold text-primary text-sm shrink-0">
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-dark text-sm">{u.name}</p>
                            <p className="text-gray-400 text-xs">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={clsx('badge border text-xs', ROLE_STYLES[u.role] || 'bg-gray-100 text-gray-600')}>
                          {u.role?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <div className={clsx('w-2 h-2 rounded-full', u.isVerified ? 'bg-green-500' : 'bg-red-400')} />
                          <span className={clsx('text-xs font-medium', u.isVerified ? 'text-green-600' : 'text-red-500')}>
                            {u.isVerified ? 'Active' : 'Blocked'}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openDetail(u)}
                            className="w-8 h-8 rounded-lg hover:bg-blue-50 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors"
                            title="View details">
                            <Eye size={15} />
                          </button>
                          <button onClick={() => handleBlock(u)}
                            disabled={actionLoading === u.id || u.role === 'ADMIN'}
                            className={clsx('w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
                              u.role === 'ADMIN' ? 'opacity-30 cursor-not-allowed' :
                              u.isVerified
                                ? 'hover:bg-orange-50 text-gray-400 hover:text-orange-600'
                                : 'hover:bg-green-50 text-gray-400 hover:text-green-600')}
                            title={u.isVerified ? 'Block user' : 'Unblock user'}>
                            {actionLoading === u.id
                              ? <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              : u.isVerified ? <ShieldOff size={15} /> : <Shield size={15} />
                            }
                          </button>
                          <button onClick={() => handleDelete(u.id)}
                            disabled={actionLoading === u.id || u.role === 'ADMIN'}
                            className={clsx('w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
                              u.role === 'ADMIN' ? 'opacity-30 cursor-not-allowed' :
                              'hover:bg-red-50 text-gray-400 hover:text-red-500')}
                            title="Delete user">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-gray-50 flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Showing {users.length} of {total} users
          </p>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>

      {/* User detail modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title="User Details" size="sm">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-orange-400 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-glow">
                {selected.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="font-display font-bold text-dark text-xl">{selected.name}</h3>
                <p className="text-gray-400 text-sm">{selected.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Role',    value: selected.role?.replace('_', ' ') },
                { label: 'Status',  value: selected.isVerified ? 'Active' : 'Blocked' },
                { label: 'User ID', value: selected.id?.slice(-12) },
                { label: 'Joined',  value: formatDate(selected.createdAt) },
              ].map(({ label, value }) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-1">{label}</p>
                  <p className="font-semibold text-dark text-sm truncate">{value}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => { handleBlock(selected); setDetailOpen(false) }}
                className={clsx('flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all',
                  selected.isVerified
                    ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200')}>
                {selected.isVerified ? '🔒 Block User' : '🔓 Unblock User'}
              </button>
              <button onClick={() => { handleDelete(selected.id); setDetailOpen(false) }}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-red-100 text-red-700 hover:bg-red-200 transition-all">
                🗑️ Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}