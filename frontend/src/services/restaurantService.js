// src/services/restaurantService.js
import axiosInstance from './axiosInstance'

export const restaurantService = {
  create:      (name)         => axiosInstance.post('/restaurants', { name }),
  getMyRestaurant: ()         => axiosInstance.get('/restaurants/my'),
  scanTable:   (restaurantId, tableId) => axiosInstance.get(`/scan/${restaurantId}/${tableId}`),
}