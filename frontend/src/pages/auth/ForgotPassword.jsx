import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function ForgotPassword() {
  usePageTitle('Reset Password')
  const [email, setEmail] = useState('')
  const [sent,  setSent]  = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO: wire to backend reset endpoint when available
    setSent(true)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md animate-slide-up">
        <Link to="/login" className="flex items-center gap-2 text-gray-400 hover:text-dark mb-8 transition-colors text-sm">
          <ArrowLeft size={16} /> Back to login
        </Link>

        {!sent ? (
          <>
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-3xl mb-6">🔑</div>
            <h2 className="font-display font-bold text-dark text-3xl mb-2">Forgot password?</h2>
            <p className="text-gray-400 mb-8">Enter your email and we'll send you reset instructions.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
                <input type="email" placeholder="your@email.com" value={email}
                  onChange={e => setEmail(e.target.value)} required
                  className="input-field pl-10" />
              </div>
              <button type="submit" className="btn-primary w-full py-3.5">Send reset link</button>
            </form>
          </>
        ) : (
          <div className="text-center py-8">
            <CheckCircle className="text-success mx-auto mb-4" size={56} />
            <h3 className="font-display font-bold text-dark text-2xl mb-2">Check your inbox</h3>
            <p className="text-gray-400 mb-6">We've sent reset instructions to <strong>{email}</strong></p>
            <Link to="/login" className="btn-primary px-8">Back to login</Link>
          </div>
        )}
      </div>
    </div>
  )
}