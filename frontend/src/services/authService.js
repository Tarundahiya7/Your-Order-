import axiosInstance from './axiosInstance'

export const authService = {
  login:       (email, password)        => axiosInstance.post('/auth/login', { email, password }),
  register:    (name, email, password, role) => axiosInstance.post('/auth/register', { name, email, password, role }),
  guest:       ()                       => axiosInstance.post('/auth/guest'),
  getMe:       ()                       => axiosInstance.get('/auth/me'),
}