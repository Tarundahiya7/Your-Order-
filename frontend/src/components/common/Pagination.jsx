import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button onClick={() => onChange(page - 1)} disabled={page === 0}
        className="btn-ghost p-2 disabled:opacity-40">
        <ChevronLeft size={18} />
      </button>
      {Array.from({ length: totalPages }, (_, i) => (
        <button key={i} onClick={() => onChange(i)}
          className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${i === page ? 'bg-primary text-white shadow-glow' : 'btn-ghost'}`}>
          {i + 1}
        </button>
      ))}
      <button onClick={() => onChange(page + 1)} disabled={page >= totalPages - 1}
        className="btn-ghost p-2 disabled:opacity-40">
        <ChevronRight size={18} />
      </button>
    </div>
  )
}