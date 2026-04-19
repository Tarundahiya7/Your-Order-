import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Search, Filter, X } from 'lucide-react'
import {menuService} from '../../services/menuServices'
import { authService } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import FoodCard from '../../components/ui/FoodCard'
import SkeletonCard from '../../components/common/SkeletonCard'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import { useDebounce } from '../../hooks/useDebounce'
import { usePageTitle } from '../../hooks/usePageTitle'
import { categoryIcon } from '../../utils/helpers'
import { toast } from 'react-toastify'

const CATEGORIES = ['ALL', 'STARTER', 'MAIN_COURSE', 'SIDE', 'DESSERT', 'BEVERAGE', 'SPECIAL']

export default function MenuPage() {
  usePageTitle('Menu')
  const { restaurantId } = useParams()
  const { isAuthenticated, guestLogin } = useAuth()

  const [menu,     setMenu]     = useState(null)
  const [items,    setItems]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [category, setCategory] = useState('ALL')
  const [page,     setPage]     = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const dSearch = useDebounce(search, 400)

  // Guest login on mount
  useEffect(() => {
    if (!isAuthenticated) guestLogin().catch(() => {})
  }, [])

  // Fetch items
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const params = {
          page,
          size: 12,
          available: true,
          ...(dSearch   && { search: dSearch }),
          ...(category !== 'ALL' && { category }),
        }
        const menuRes  = await menuService.getPublicMenu(restaurantId)
        const itemsRes = await menuService.getMenuItems(restaurantId, params)
        setMenu(menuRes.data.data)
        setItems(itemsRes.data.data.content)
        setTotalPages(itemsRes.data.data.totalPages)
      } catch (err) {
        toast.error('Failed to load menu')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [restaurantId, dSearch, category, page])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Restaurant banner */}
      <div className="relative rounded-3xl overflow-hidden bg-dark mb-8 h-48 flex items-end p-6">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #FF6B35 0%, transparent 50%)' }} />
        <div className="relative z-10">
          <p className="text-primary text-sm font-semibold mb-1">📍 {restaurant?.city || 'Restaurant'}</p>
          <h1 className="font-display font-bold text-white text-3xl">{menu?.restaurantId || 'Restaurant Menu'}</h1>
          <p className="text-gray-400 text-sm mt-1">{items.length} items available</p>
        </div>
        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-8xl opacity-20">🍽️</div>
      </div>

      {/* Search + Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
          <input type="text" placeholder="Search dishes..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10" />
          {search && (
            <button onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark">
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => { setCategory(cat); setPage(0) }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0
              ${category === cat ? 'bg-primary text-white shadow-glow' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>
            {cat !== 'ALL' && categoryIcon(cat)} {cat === 'ALL' ? '🍽️ All' : cat.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon="🔍" title="No items found"
          subtitle="Try a different search or category"
          action={<button onClick={() => { setSearch(''); setCategory('ALL') }} className="btn-outline">Clear filters</button>} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-fade-in">
            {items.map(item => <FoodCard key={item.itemId} item={item} />)}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  )
}