import clsx from 'clsx'

export default function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <div className={clsx('border-2 border-gray-200 border-t-primary rounded-full animate-spin', sizes[size], className)} />
  )
}

export function PageSpinner() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-3 border-gray-200 border-t-primary rounded-full animate-spin" style={{borderWidth:3}} />
      <p className="text-gray-400 text-sm animate-pulse-soft">Loading...</p>
    </div>
  )
}