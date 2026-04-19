// src/services/axiosInstance.js
import axios from 'axios'
import { toast } from 'react-toastify'

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

axiosInstance.interceptors.request.use(config => {
  const token = localStorage.getItem('yo_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

axiosInstance.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status

    if (status === 401) {
      // Only auto-logout if token exists (not on login/register attempts)
      const token = localStorage.getItem('yo_token')
      if (token) {
        localStorage.removeItem('yo_token')
        localStorage.removeItem('yo_user')
        toast.error('Session expired. Please log in again.')
        window.location.href = '/login'
      }
    } else if (status === 403) {
      toast.error('You do not have permission for this action.')
    } else if (!err.response) {
      toast.error('Network error. Check your connection.')
    }
    // Do NOT toast 400/409/422 here — let the calling code handle those
    return Promise.reject(err)
  }
)

export default axiosInstance