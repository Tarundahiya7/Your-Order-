import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import axiosInstance from '../../services/axiosInstance'
import { QrCode, RefreshCw, Download } from 'lucide-react'
import { toast } from 'react-toastify'
import { PageSpinner } from '../../components/common/Spinner'
import { usePageTitle } from '../../hooks/usePageTitle'

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:8080'

export default function QRManagement() {
  usePageTitle('QR Code')
  const { user }        = useAuth()
  const [qr,  setQr]   = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    axiosInstance.get('/restaurants/my/qr')
      .then(({ data }) => setQr(data.data))
      .catch(() => setQr(null))
      .finally(() => setLoading(false))
  }, [])

  const generate = async () => {
    setGenerating(true)
    try {
      const { data } = await axiosInstance.post('/restaurants/my/qr/generate')
      setQr(data.data)
      toast.success('QR code generated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate QR')
    } finally { setGenerating(false) }
  }

  const downloadQR = () => {
    if (!qr?.qrCodeUrl) return
    const link    = document.createElement('a')
    link.href     = API_BASE + qr.qrCodeUrl
    link.download = 'restaurant-qr.png'
    link.click()
  }

  if (loading) return <PageSpinner />

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-dark text-2xl">QR Code</h1>
        <p className="text-gray-400 text-sm mt-1">
          One QR code for your entire restaurant. Customers scan it to view your menu and place orders.
        </p>
      </div>

      <div className="card text-center py-10">
        {qr ? (
          <>
            <p className="text-sm text-gray-500 mb-4">
              Scan this QR to open your menu
            </p>
            <img
              src={API_BASE + qr.qrCodeUrl}
              alt="Restaurant QR Code"
              className="w-56 h-56 mx-auto rounded-2xl border-4 border-gray-100 shadow-card mb-6"
            />
            <p className="text-xs text-gray-400 mb-1">Encoded URL:</p>
            <p className="text-xs text-primary font-mono bg-primary/5 rounded-xl px-4 py-2 mb-6 break-all">
              {qr.qrCodePayload}
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <button onClick={downloadQR}
                className="btn-primary flex items-center gap-2 text-sm px-6">
                <Download size={16} /> Download QR
              </button>
              <button onClick={generate} disabled={generating}
                className="btn-outline flex items-center gap-2 text-sm px-6">
                <RefreshCw size={16} className={generating ? 'animate-spin' : ''} />
                {generating ? 'Regenerating...' : 'Regenerate'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <QrCode className="text-gray-400" size={40} />
            </div>
            <h3 className="font-display font-bold text-dark text-xl mb-2">No QR code yet</h3>
            <p className="text-gray-400 text-sm mb-6">
              Generate a QR code for your restaurant. Place it on tables, walls, or menus.
            </p>
            <button onClick={generate} disabled={generating}
              className="btn-primary px-8 py-3.5 flex items-center gap-2 mx-auto">
              <QrCode size={18} />
              {generating ? 'Generating...' : 'Generate QR Code'}
            </button>
          </>
        )}
      </div>

      {qr && (
        <div className="card bg-primary/5 border border-primary/20">
          <h3 className="font-semibold text-dark mb-3">📋 How to use</h3>
          <ol className="space-y-2 text-sm text-gray-600">
            <li className="flex gap-2"><span className="w-5 h-5 bg-primary text-white rounded-full flex items-center justify-center text-xs shrink-0">1</span> Download and print the QR code</li>
            <li className="flex gap-2"><span className="w-5 h-5 bg-primary text-white rounded-full flex items-center justify-center text-xs shrink-0">2</span> Place it on your restaurant tables, walls or entrance</li>
            <li className="flex gap-2"><span className="w-5 h-5 bg-primary text-white rounded-full flex items-center justify-center text-xs shrink-0">3</span> Customers scan → view menu → place order instantly</li>
            <li className="flex gap-2"><span className="w-5 h-5 bg-primary text-white rounded-full flex items-center justify-center text-xs shrink-0">4</span> You receive orders in real-time on your dashboard</li>
          </ol>
        </div>
      )}
    </div>
  )
}