import axiosInstance from './axiosInstance'

export const adminService = {
  getAnalytics:        ()               => axiosInstance.get('/admin/analytics'),
  getAllUsers:          (params)         => axiosInstance.get('/admin/users', { params }),
  blockUser:           (id)             => axiosInstance.patch(`/admin/users/${id}/block`),
  unblockUser:         (id)             => axiosInstance.patch(`/admin/users/${id}/unblock`),
  deleteUser:          (id)             => axiosInstance.delete(`/admin/users/${id}`),
  getAllRestaurants:    (params)         => axiosInstance.get('/admin/restaurants', { params }),
  approveRestaurant:   (id)             => axiosInstance.patch(`/admin/restaurants/${id}/approve`),
  revokeRestaurant:    (id)             => axiosInstance.patch(`/admin/restaurants/${id}/revoke`),
  deleteRestaurant:    (id)             => axiosInstance.delete(`/admin/restaurants/${id}`),
  getLiveOrders:       (restaurantId)   => axiosInstance.get(`/dashboard/restaurant/${restaurantId}/live-orders`),
  getTodayRevenue:     (restaurantId)   => axiosInstance.get(`/dashboard/restaurant/${restaurantId}/revenue/today`),
  getRevenueRange:     (restaurantId, from, to) => axiosInstance.get(`/dashboard/restaurant/${restaurantId}/revenue/range`, { params: { from, to } }),
  getDashboardTables:  (restaurantId)   => axiosInstance.get(`/dashboard/restaurant/${restaurantId}/tables`),
}