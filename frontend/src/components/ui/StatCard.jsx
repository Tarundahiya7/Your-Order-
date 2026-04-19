export default function StatCard({ icon, label, value, sub, color = 'primary', trend }) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    green:   'bg-green-100   text-green-600',
    blue:    'bg-blue-100    text-blue-600',
    purple:  'bg-purple-100  text-purple-600',
    orange:  'bg-orange-100  text-orange-600',
  }
  return (
    <div className="card-hover group">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${colors[color]}`}>
          {icon}
        </div>
        {trend && (
          <span className={`badge text-xs ${trend > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-3xl font-display font-bold text-dark mb-1">{value}</p>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}