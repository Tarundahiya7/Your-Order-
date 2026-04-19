export const formatPrice = (n) => `₹${Number(n).toFixed(2)}`

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const statusColor = (status) => ({
  PENDING:   'bg-yellow-100 text-yellow-700 border-yellow-200',
  CONFIRMED: 'bg-blue-100  text-blue-700  border-blue-200',
  PREPARING: 'bg-purple-100 text-purple-700 border-purple-200',
  READY:     'bg-green-100 text-green-700 border-green-200',
  SERVED:    'bg-gray-100  text-gray-600  border-gray-200',
  CANCELLED: 'bg-red-100   text-red-600   border-red-200',
}[status] || 'bg-gray-100 text-gray-600')

export const statusIcon = (status) => ({
  PENDING:   '⏳',
  CONFIRMED: '✅',
  PREPARING: '👨‍🍳',
  READY:     '🔔',
  SERVED:    '🍽️',
  CANCELLED: '❌',
}[status] || '•')

export const categoryIcon = (cat) => ({
  STARTER:     '🥗',
  MAIN_COURSE: '🍛',
  DESSERT:     '🍰',
  BEVERAGE:    '🥤',
  SIDE:        '🍟',
  SPECIAL:     '⭐',
}[cat] || '🍽️')

export const handleApiError = (err) => {
  const details = err.response?.data?.details
  if (details && typeof details === 'object') {
    return Object.values(details).join('. ')
  }
  return err.response?.data?.message || err.message || 'Something went wrong'
}