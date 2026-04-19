import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { orderService } from '../../services/orderService'
import { toast } from 'react-toastify'
import { Download } from 'lucide-react'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function InvoicePage() {
  usePageTitle('Invoice')
  const { restaurantId, orderId } = useParams()
  const [loading, setLoading] = useState(false)

  const handleDownload = async () => {
    setLoading(true)
    try {
      const res = await orderService.getInvoice(restaurantId, orderId)
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a   = document.createElement('a')
      a.href    = url
      a.download = `invoice-${orderId}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('Invoice downloaded!')
    } catch { toast.error('Failed to download invoice') }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-8 text-center">
      <div className="card py-12">
        <div className="text-6xl mb-4">📄</div>
        <h1 className="font-display font-bold text-dark text-2xl mb-2">Order Invoice</h1>
        <p className="text-gray-400 mb-2">Order #{orderId?.slice(-8)}</p>
        <p className="text-gray-400 text-sm mb-8">Click below to download your PDF invoice</p>
        <button onClick={handleDownload} disabled={loading}
          className="btn-primary px-8 py-3.5 flex items-center gap-2 mx-auto">
          <Download size={18} />
          {loading ? 'Downloading...' : 'Download Invoice PDF'}
        </button>
      </div>
    </div>
  )
}