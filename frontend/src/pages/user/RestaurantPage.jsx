import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapPin, Star, Phone, ChevronRight, QrCode } from 'lucide-react'
import axiosInstance from '../../services/axiosInstance'
import {menuService} from '../../services/menuServices'
import { orderService } from '../../services/orderService'
import FoodCard from '../../components/ui/FoodCard'
import SkeletonCard from '../../components/common/SkeletonCard'
import Pagination from '../../components/common/Pagination'
import { PageSpinner } from '../../components/common/Spinner'
import { useDebounce } from '../../hooks/useDebounce'
import { useAuth } from '../../context/AuthContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { categoryIcon } from '../../utils/helpers'
import { toast } from 'react-toastify'
import { Search, X } from 'lucide-react'

const CATEGORIES = ['ALL','STARTER','MAIN_COURSE','SIDE','DESSERT','BEVERAGE','SPECIAL']

export default function RestaurantPage() {
  const { restaurantId } = useParams()
  const { isAuthenticated, guestLogin } = useAuth()

  const [restaurant, setRestaurant] = useState(null)
  const [items,      setItems]      = useState([])
  const [reviews,    setReviews]    = useState([])
  const [loading,    setLoading]    = useState(true)
  const [itemsLoading, setItemsLoading] = useState(false)
  const [category,   setCategory]   = useState('ALL')
  const [search,     setSearch]     = useState('')
  const [page,       setPage]       = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [activeTab,  setActiveTab]  = useState('menu') // 'menu' | 'reviews'

  const debouncedSearch = useDebounce(search, 400)

  usePageTitle(restaurant?.name || 'Restaurant')

  // Guest login on mount
  useEffect(() => {
    if (!isAuthenticated) guestLogin().catch(() => {})
  }, [])

  // Load restaurant details
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [restRes, reviewRes] = await Promise.allSettled([
          axiosInstance.get(`/restaurants/${restaurantId}`),
          orderService.getReviews(restaurantId, { page: 0, size: 5 })
        ])
        if (restRes.status === 'fulfilled') setRestaurant(restRes.value.data.data)
        if (reviewRes.status === 'fulfilled') setReviews(reviewRes.value.data.data?.content || [])
      } catch { toast.error('Failed to load restaurant') }
      finally { setLoading(false) }
    }
    load()
  }, [restaurantId])

  // Load menu items
  useEffect(() => {
    const loadItems = async () => {
      setItemsLoading(true)
      try {
        const params = {
          page, size: 12, available: true,
          ...(debouncedSearch && { search: debouncedSearch }),
          ...(category !== 'ALL' && { category }),
        }
        const { data } = await menuService.getMenuItems(restaurantId, params)
        setItems(data.data?.content || [])
        setTotalPages(data.data?.totalPages || 0)
      } catch {} finally { setItemsLoading(false) }
    }
    loadItems()
  }, [restaurantId, debouncedSearch, category, page])

  if (loading) return <PageSpinner />
  if (!restaurant) return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="text-gray-400">Restaurant not found</p>
      <Link to="/discover" className="btn-primary mt-4 inline-block">Browse restaurants</Link>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">

      {/* Restaurant header */}
      <div className="relative rounded-3xl overflow-hidden bg-dark mb-6 h-56 flex items-end p-6">
        <div className="absolute inset-0"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #FF6B35 0%, transparent 50%)' }} />
        {restaurant.logoUrl && (
          <img src={restaurant.logoUrl} alt={restaurant.name}
            className="absolute inset-0 w-full h-full object-cover opacity-20" />
        )}
        <div className="relative z-10 flex items-end justify-between w-full flex-wrap gap-4">
          <div>
            {restaurant.cuisine && (
              <span className="badge bg-primary/20 text-primary border border-primary/30 mb-2">
                {restaurant.cuisine}
              </span>
            )}
            <h1 className="font-display font-bold text-white text-3xl">{restaurant.name}</h1>
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              {restaurant.averageRating > 0 && (
                <span className="flex items-center gap-1 text-yellow-400 text-sm font-semibold">
                  <Star size={14} className="fill-yellow-400" />
                  {restaurant.averageRating} ({restaurant.totalReviews} reviews)
                </span>
              )}
              {(restaurant.address || restaurant.city) && (
                <span className="flex items-center gap-1 text-gray-300 text-sm">
                  <MapPin size={13} />
                  {[restaurant.address, restaurant.city].filter(Boolean).join(', ')}
                </span>
              )}
            </div>
          </div>

          <Link to={`/menu/${restaurantId}`}
            className="btn-primary flex items-center gap-2 shrink-0">
            <QrCode size={16} /> Order Now
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit">
        {[['menu','🍽️ Menu'],['reviews','⭐ Reviews']].map(([tab, label]) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab ? 'bg-white text-dark shadow-card' : 'text-gray-500 hover:text-dark'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Menu Tab */}
      {activeTab === 'menu' && (
        <>
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input type="text" placeholder="Search dishes..." value={search}
              onChange={e => setSearch(e.target.value)} className="input-field pl-10" />
            {search && (
              <button onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                <X size={15} />
              </button>
            )}
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => { setCategory(cat); setPage(0) }}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-all ${
                  category === cat
                    ? 'bg-primary text-white shadow-glow'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-primary'
                }`}>
                {cat !== 'ALL' && categoryIcon(cat)}
                {cat === 'ALL' ? '🍽️ All' : cat.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Items grid */}
          {itemsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-fade-in">
                {items.map(item => <FoodCard key={item.itemId} item={item} restaurantId={restaurantId} />)}
              </div>
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </>
          )}
        </>
      )}

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <ReviewsSection restaurantId={restaurantId} initialReviews={reviews} rating={restaurant.averageRating} total={restaurant.totalReviews} />
      )}
    </div>
  )
}

function ReviewsSection({ restaurantId, initialReviews, rating, total }) {
  const [reviews, setReviews]   = useState(initialReviews)
  const [loading, setLoading]   = useState(false)
  const [page,    setPage]      = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    if (page === 0) return
    setLoading(true)
    orderService.getReviews(restaurantId, { page, size: 10 })
      .then(({ data }) => {
        setReviews(data.data?.content || [])
        setTotalPages(data.data?.totalPages || 1)
      })
      .finally(() => setLoading(false))
  }, [page])

  return (
    <div>
      {/* Rating summary */}
      {rating > 0 && (
        <div className="card flex items-center gap-6 mb-6">
          <div className="text-center">
            <p className="text-5xl font-display font-bold text-dark">{rating}</p>
            <div className="flex gap-0.5 justify-center mt-1">
              {[1,2,3,4,5].map(n => (
                <Star key={n} size={14}
                  className={n <= Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'} />
              ))}
            </div>
            <p className="text-gray-400 text-xs mt-1">{total} reviews</p>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <span className="text-4xl block mb-3">⭐</span>
          <p>No reviews yet. Be the first to review!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <div key={review.id} className="card border border-gray-100">
              <div className="flex items-start justify-between mb-2">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(n => (
                    <Star key={n} size={14}
                      className={n <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'} />
                  ))}
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(review.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>
              {review.comment && <p className="text-gray-600 text-sm">{review.comment}</p>}
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      )}
    </div>
  )
}