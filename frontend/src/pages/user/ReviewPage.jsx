import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Star } from 'lucide-react'
import { orderService } from '../../services/orderService'
import { toast } from 'react-toastify'
import { handleApiError } from '../../utils/helpers'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function ReviewPage() {
  usePageTitle('Leave Review')
  const { orderId } = useParams()
  const navigate    = useNavigate()
  const [rating,    setRating]  = useState(0)
  const [hovered,   setHovered] = useState(0)
  const [comment,   setComment] = useState('')
  const [loading,   setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) { toast.warning('Please select a rating'); return }
    setLoading(true)
    try {
      await orderService.submitReview({ orderId, rating, comment })
      toast.success('Thank you for your review! ⭐')
      navigate('/orders/past')
    } catch (err) { toast.error(handleApiError(err)) }
    finally { setLoading(false) }
  }

  const labels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!']

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="card text-center py-8">
        <div className="text-5xl mb-4">⭐</div>
        <h1 className="font-display font-bold text-dark text-2xl mb-2">Rate your experience</h1>
        <p className="text-gray-400 mb-8">How was your meal?</p>

        <div className="flex justify-center gap-2 mb-3">
          {[1,2,3,4,5].map(n => (
            <button key={n} type="button"
              onMouseEnter={() => setHovered(n)} onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(n)}
              className="transition-transform hover:scale-125 active:scale-95">
              <Star size={40} className={`transition-colors ${n <= (hovered || rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
            </button>
          ))}
        </div>

        {(hovered || rating) > 0 && (
          <p className="text-primary font-semibold mb-6 animate-fade-in">{labels[hovered || rating]}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="text-sm font-semibold text-dark block mb-2">Your comments (optional)</label>
            <textarea rows={4} value={comment} onChange={e => setComment(e.target.value)}
              placeholder="What did you love? What could be better?"
              className="input-field resize-none" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  )
}