export default function EmptyState({ icon = '📭', title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 animate-fade-in">
      <div className="text-6xl">{icon}</div>
      <h3 className="text-xl font-display font-semibold text-dark">{title}</h3>
      {subtitle && <p className="text-gray-400 text-center max-w-xs">{subtitle}</p>}
      {action}
    </div>
  )
}