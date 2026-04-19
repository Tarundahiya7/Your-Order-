import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MapPin, Search, Star, Navigation, ChevronRight,
         X, ChevronLeft, Clock, TrendingUp, Percent } from 'lucide-react'
import axiosInstance from '../../services/axiosInstance'
import { useDebounce } from '../../hooks/useDebounce'
import { useAuth } from '../../context/AuthContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { toast } from 'react-toastify'
import clsx from 'clsx'

// ── Food category chips ────────────────────────────────────────────────────
const FOOD_CATEGORIES = [
  { label: 'All',          emoji: '🍽️' },
  { label: 'Burger',       emoji: '🍔' },
  { label: 'Pizza',        emoji: '🍕' },
  { label: 'Biryani',      emoji: '🍛' },
  { label: 'Desserts',     emoji: '🍰' },
  { label: 'Noodles',      emoji: '🍜' },
  { label: 'Coffee',       emoji: '☕' },
  { label: 'South Indian', emoji: '🥘' },
  { label: 'Pasta',        emoji: '🍝' },
  { label: 'Samosa',       emoji: '🥟' },
  { label: 'Sushi',        emoji: '🍣' },
  { label: 'Rolls',        emoji: '🌯' },
]

const SORT_OPTIONS = [
  { value: 'rating',   label: 'Top Rated' },
  { value: 'distance', label: 'Nearest' },
  { value: 'newest',   label: 'Newest' },
]

const OFFERS = [
  { icon: '🎉', title: 'Up to 30% OFF',    sub: 'On your first order', color: 'from-orange-500 to-primary' },
  { icon: '🚀', title: 'Free Delivery',    sub: 'On orders above ₹299', color: 'from-green-500 to-emerald-600' },
  { icon: '⭐', title: 'Top Rated Near You',sub: 'Rated 4.5+ by diners', color: 'from-yellow-500 to-orange-500' },
  { icon: '🔥', title: 'Trending Now',     sub: 'Most ordered today',   color: 'from-red-500 to-pink-500' },
]

// ── Skeleton card ──────────────────────────────────────────────────────────
function RestaurantSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
      <div className="h-44 bg-gray-100" />
      <div className="p-4 space-y-2">
        <div className="h-5 bg-gray-100 rounded-lg w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-3 bg-gray-100 rounded w-2/3" />
        <div className="h-8 bg-gray-100 rounded-xl mt-3" />
      </div>
    </div>
  )
}

// ── Restaurant card ────────────────────────────────────────────────────────
function RestaurantCard({ restaurant: r }) {
  return (
    <Link to={`/restaurant/${r.id}`}
      className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-card hover:shadow-float hover:-translate-y-1 transition-all duration-300 group block">

      {/* Image */}
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-orange-50 to-red-50">
        {r.logoUrl ? (
          <img src={r.logoUrl} alt={r.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-7xl opacity-40">🍽️</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          {r.cuisine && (
            <span className="bg-white/95 backdrop-blur-sm text-xs font-semibold text-dark px-3 py-1 rounded-full shadow-sm">
              {r.cuisine}
            </span>
          )}
          {r.distanceKm != null && (
            <span className="bg-dark/70 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 ml-auto">
              <MapPin size={10} /> {r.distanceKm} km
            </span>
          )}
        </div>

        {/* Offer strip */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-green-600/90 to-transparent py-2 px-3">
          <p className="text-white text-xs font-semibold">🏷️ Up to 30% off with promo</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-display font-bold text-dark text-base leading-tight group-hover:text-primary transition-colors">
            {r.name}
          </h3>
          {r.averageRating > 0 && (
            <div className="flex items-center gap-1 bg-green-600 text-white text-xs font-bold px-2 py-0.5 rounded-lg shrink-0">
              <Star size={10} className="fill-white" /> {r.averageRating}
            </div>
          )}
        </div>

        <p className="text-gray-400 text-xs mb-1">{r.cuisine || 'Multi Cuisine'} • {r.city || 'Your city'}</p>

        {(r.address) && (
          <p className="flex items-center gap-1 text-gray-400 text-xs mb-3 truncate">
            <MapPin size={10} className="shrink-0" /> {r.address}
          </p>
        )}

        {r.totalReviews > 0 && (
          <p className="text-gray-400 text-xs mb-3">{r.totalReviews} ratings</p>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <div className={clsx('w-2 h-2 rounded-full', r.active ? 'bg-green-500' : 'bg-red-400')} />
            <span className="text-xs text-gray-500 font-medium">{r.active ? 'Open Now' : 'Closed'}</span>
          </div>
          <span className="text-primary text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
            Order Now <ChevronRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default function DiscoverPage() {
  usePageTitle('Discover Restaurants')
  const { isAuthenticated, guestLogin } = useAuth()
  const navigate = useNavigate()

  const [restaurants, setRestaurants]   = useState([])
  const [loading,     setLoading]       = useState(false)
  const [search,      setSearch]        = useState('')
  const [location,    setLocation]      = useState(null)
  const [locLoading,  setLocLoading]    = useState(false)
  const [mode,        setMode]          = useState('all')
  const [sortBy,      setSortBy]        = useState('rating')
  const [foodCat,     setFoodCat]       = useState('All')
  const catScrollRef = useRef(null)

  const debouncedSearch = useDebounce(search, 400)

  useEffect(() => { if (!isAuthenticated) guestLogin().catch(() => {}) }, [])
  useEffect(() => { loadAll() }, [])
  useEffect(() => {
    if (mode === 'nearby' && location) loadNearby(location.lat, location.lng)
    else loadAll(debouncedSearch)
  }, [debouncedSearch])

  const loadAll = async (keyword = '') => {
    setLoading(true)
    try {
      const { data } = await axiosInstance.get('/restaurants/search',
        { params: keyword ? { keyword } : {} })
      setRestaurants(sortRestaurants(data.data || [], sortBy))
    } catch { toast.error('Failed to load restaurants') }
    finally { setLoading(false) }
  }

  const loadNearby = async (lat, lng) => {
    setLoading(true)
    try {
      const { data } = await axiosInstance.get('/restaurants/nearby',
        { params: { latitude: lat, longitude: lng, radiusKm: 10 } })
      setRestaurants(sortRestaurants(data.data || [], sortBy))
      setMode('nearby')
    } catch { toast.error('Failed to load nearby restaurants') }
    finally { setLoading(false) }
  }

  const sortRestaurants = (list, by) => {
    if (by === 'rating') return [...list].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
    if (by === 'distance') return [...list].sort((a, b) => (a.distanceKm || 999) - (b.distanceKm || 999))
    return list
  }

  const getLocation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return }
    setLocLoading(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setLocation(coords)
        loadNearby(coords.lat, coords.lng)
        setLocLoading(false)
        toast.success('📍 Showing restaurants near you!')
      },
      () => { toast.error('Could not get location. Allow location access.'); setLocLoading(false) },
      { timeout: 10000 }
    )
  }

  const filtered = foodCat === 'All'
    ? restaurants
    : restaurants.filter(r => r.cuisine?.toLowerCase().includes(foodCat.toLowerCase()))

  const scrollCats = (dir) => {
    if (catScrollRef.current) catScrollRef.current.scrollLeft += dir * 200
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">

      {/* ── Hero Banner ───────────────────────────────────────────────── */}
      <div className="relative rounded-3xl overflow-hidden bg-dark mt-4 mb-6 min-h-52"
        style={{ background: 'linear-gradient(135deg, #1E1E2F 0%, #2d1810 100%)' }}>

        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-64 h-64 opacity-20 rounded-full"
          style={{ background: 'radial-gradient(circle, #FF6B35 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
        <div className="absolute bottom-0 left-20 w-40 h-40 opacity-10 rounded-full"
          style={{ background: 'radial-gradient(circle, #FF8C5A 0%, transparent 70%)' }} />

        <div className="relative z-10 p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="badge bg-primary/20 text-primary border border-primary/30 text-xs">🔥 Best Restaurants</span>
            </div>
            <h1 className="font-display font-bold text-white text-3xl sm:text-4xl leading-tight mb-2">
              Scan. Order.<br />
              <span style={{ background: 'linear-gradient(135deg, #FF6B35, #FF8C5A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Enjoy Your Meal.
              </span>
            </h1>
            <p className="text-gray-400 text-sm mb-5 max-w-sm">
              Find restaurants near you, scan the QR at your table and order instantly — no waiting, no hassle.
            </p>

            {/* Search bar */}
            <div className="flex gap-2 max-w-lg">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
                <input type="text"
                  placeholder="Search restaurant or cuisine..."
                  value={search} onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 text-sm backdrop-blur-sm transition-all"
                />
                {search && (
                  <button onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                    <X size={15} />
                  </button>
                )}
              </div>
              <button onClick={mode === 'nearby' ? () => { setMode('all'); setLocation(null); loadAll() } : getLocation}
                disabled={locLoading}
                className={clsx('flex items-center gap-2 px-4 py-3.5 rounded-2xl font-semibold text-sm transition-all shrink-0',
                  mode === 'nearby'
                    ? 'bg-primary text-white shadow-glow'
                    : 'bg-white/10 text-white border border-white/20 hover:bg-white/20')}>
                {locLoading
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Navigation size={16} />}
                {mode === 'nearby' ? 'Near me ✓' : 'Near me'}
              </button>
            </div>
          </div>

          {/* Right illustration */}
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            {['🍛','🍕','🍔','🍜'].map((e, i) => (
              <div key={i} className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-3xl backdrop-blur-sm border border-white/10"
                style={{ animationDelay: `${i * 0.1}s`, transform: `translateY(${i % 2 === 0 ? '-8px' : '8px'})` }}>
                {e}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Offer strips ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {OFFERS.map(o => (
          <div key={o.title}
            className={`bg-gradient-to-r ${o.color} rounded-2xl p-4 text-white cursor-pointer hover:scale-105 active:scale-95 transition-transform`}>
            <span className="text-2xl block mb-1">{o.icon}</span>
            <p className="font-bold text-sm leading-tight">{o.title}</p>
            <p className="text-white/70 text-xs mt-0.5">{o.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Food category chips ────────────────────────────────────────── */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-dark text-lg">What's on your mind?</h2>
          <div className="flex gap-1">
            <button onClick={() => scrollCats(-1)} className="w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:border-primary hover:text-primary transition-colors shadow-sm">
              <ChevronLeft size={14} />
            </button>
            <button onClick={() => scrollCats(1)} className="w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:border-primary hover:text-primary transition-colors shadow-sm">
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div ref={catScrollRef}
          className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide scroll-smooth">
          {FOOD_CATEGORIES.map(cat => (
            <button key={cat.label} onClick={() => setFoodCat(cat.label)}
              className={clsx('flex flex-col items-center gap-2 shrink-0 transition-all group',
                foodCat === cat.label ? 'scale-105' : 'hover:scale-105')}>
              <div className={clsx('w-16 h-16 rounded-2xl flex items-center justify-center text-3xl transition-all border-2',
                foodCat === cat.label
                  ? 'bg-primary/10 border-primary shadow-glow'
                  : 'bg-orange-50/60 border-transparent hover:border-orange-200')}>
                {cat.emoji}
              </div>
              <span className={clsx('text-xs font-medium transition-colors',
                foodCat === cat.label ? 'text-primary font-bold' : 'text-gray-600')}>
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Sort + results header ──────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <div className="flex items-center gap-2">
          <TrendingUp size={16} className="text-primary" />
          <h2 className="font-display font-bold text-dark text-lg">
            {mode === 'nearby' ? '📍 Near You' : 'All Restaurants'}
          </h2>
          <span className="badge bg-gray-100 text-gray-600 text-xs">{filtered.length} places</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-medium">Sort by:</span>
          {SORT_OPTIONS.map(s => (
            <button key={s.value}
              onClick={() => { setSortBy(s.value); setRestaurants(sortRestaurants(restaurants, s.value)) }}
              className={clsx('px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border',
                sortBy === s.value
                  ? 'bg-dark text-white border-dark'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400')}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Location banner ───────────────────────────────────────────── */}
      {mode === 'nearby' && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-5 animate-fade-in">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm text-green-700 font-medium">Showing restaurants within 10km</span>
          <button onClick={() => { setMode('all'); setLocation(null); loadAll() }}
            className="ml-auto text-xs text-green-600 hover:underline font-semibold flex items-center gap-1">
            <X size={12} /> Clear
          </button>
        </div>
      )}

      {/* ── Restaurant grid ───────────────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-12">
          {Array(8).fill(0).map((_, i) => <RestaurantSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <span className="text-6xl">🔍</span>
          <h3 className="font-display font-bold text-dark text-xl">No restaurants found</h3>
          <p className="text-gray-400 text-center">
            {mode === 'nearby' ? 'No restaurants within 10km. Try increasing the range.' : 'Try a different search or category'}
          </p>
          <button onClick={() => { setSearch(''); setFoodCat('All'); loadAll() }} className="btn-primary">
            Show all restaurants
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-12">
          {filtered.map(r => <RestaurantCard key={r.id} restaurant={r} />)}
        </div>
      )}
    </div>
  )
}