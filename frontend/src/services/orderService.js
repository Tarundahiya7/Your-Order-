import axiosInstance from './axiosInstance'

export const orderService = {
  placeOrder:          (body)                      => axiosInstance.post('/orders', body),
  getMyOrders:         (params)                    => axiosInstance.get('/orders/my', { params }),
  cancelOrder:         (orderId)                   => axiosInstance.delete(`/orders/${orderId}/cancel`),
  getRestaurantOrders: (restaurantId, params)      => axiosInstance.get(`/orders/restaurant/${restaurantId}`, { params }),
  getTableOrders:      (restaurantId, tableId)     => axiosInstance.get(`/orders/restaurant/${restaurantId}/table/${tableId}`),
  updateStatus:        (restaurantId, orderId, status) => axiosInstance.patch(`/orders/restaurant/${restaurantId}/${orderId}/status`, { status }),
  updatePayment:       (restaurantId, orderId, paymentStatus) => axiosInstance.patch(`/orders/restaurant/${restaurantId}/${orderId}/payment`, { paymentStatus }),
  getInvoice:          (restaurantId, orderId)     => axiosInstance.get(`/invoices/${restaurantId}/${orderId}`, { responseType: 'blob' }),
  submitReview:        (body)                      => axiosInstance.post('/reviews', body),
  getReviews:          (restaurantId, params)      => axiosInstance.get(`/reviews/${restaurantId}`, { params }),
}