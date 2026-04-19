import { Plus, Star, Clock } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { formatPrice, categoryIcon } from '../../utils/helpers'
import { useParams } from 'react-router-dom'
import clsx from 'clsx'

export default function FoodCard({ item , restaurantId: propRestaurantId}) {
  const params = useParams()
  const { addItem } = useCart()
  const restaurantId = propRestaurantId || params.restaurantId

  const handleAdd = () => addItem({
    itemId:   item.itemId,
    name:     item.name,
    price:    item.price,
    imageUrl: item.imageUrl,
  }, restaurantId || propRestaurantId, null)

  return (
    <div className="card-hover group cursor-pointer overflow-hidden p-0 rounded-2xl">
      {/* Image */}
      <div className="relative overflow-hidden bg-gray-50 h-44">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-orange-50 to-red-50">
            {categoryIcon(item.category)}
          </div>
        )}
        {/* Category badge */}
        <span className="absolute top-3 left-3 badge bg-white/90 text-dark text-[11px] backdrop-blur-sm shadow-sm">
          {categoryIcon(item.category)} {item.category?.replace('_', ' ')}
        </span>
        {!item.available && (
          <div className="absolute inset-0 bg-dark/50 flex items-center justify-center backdrop-blur-sm">
            <span className="badge bg-dark text-white text-xs">Unavailable</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-display font-semibold text-dark text-base leading-tight mb-1 group-hover:text-primary transition-colors">
          {item.name}
        </h3>
        {item.description && (
          <p className="text-gray-400 text-xs leading-relaxed mb-3 line-clamp-2">{item.description}</p>
        )}

        <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
          {item.prepTimeMinutes && (
            <span className="flex items-center gap-1">
              <Clock size={11} /> {item.prepTimeMinutes}m
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-dark text-lg">{formatPrice(item.price)}</span>
          {item.available && (
            <button onClick={handleAdd}
              className="w-9 h-9 bg-primary text-white rounded-xl flex items-center justify-center hover:bg-primary-dark hover:scale-110 active:scale-95 transition-all shadow-sm hover:shadow-glow">
              <Plus size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}