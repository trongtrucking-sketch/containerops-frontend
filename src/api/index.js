import axios from 'axios'
import { useAuthStore } from '@/store/auth'

export const api = axios.create({
  baseURL: '/api',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' }
})

// Tự gắn JWT token vào mọi request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Tự logout nếu token hết hạn (401)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
}

// ─── OTP ──────────────────────────────────────────────────────────────────────
export const otpApi = {
  send:            (phone) => api.post('/otp/send', { phone }),
  verify:          (phone, code) => api.post('/otp/verify', { phone, code }),
  verifyAnonymous: (phone, code) => api.post('/otp/verify-anonymous', { phone, code }),
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export const ordersApi = {
  marketplace: (params) => api.get('/orders/marketplace', { params }),
  mine:        ()       => api.get('/orders/mine'),
  create:      (data)   => api.post('/orders', data),
  get:         (id)     => api.get(`/orders/${id}`),
  cancel:      (id)     => api.patch(`/orders/${id}/cancel`),
}

// ─── Matches ──────────────────────────────────────────────────────────────────
export const matchesApi = {
  create:          (data) => api.post('/matches', data),
  incoming:        ()     => api.get('/matches/incoming'),
  mine:            ()     => api.get('/matches/mine'),
  shipperConfirm:  (id)   => api.patch(`/matches/${id}/shipper-confirm`),
  carrierConfirm:  (id)   => api.patch(`/matches/${id}/carrier-confirm`),
  reject:          (id)   => api.patch(`/matches/${id}/reject`),
}

// ─── Carriers ─────────────────────────────────────────────────────────────────
export const carriersApi = {
  profile:       ()     => api.get('/carriers/profile'),
  updateProfile: (data) => api.patch('/carriers/profile', data),
  addVehicle:    (data) => api.post('/carriers/vehicles', data),
  toggleVehicle: (id, available) => api.patch(`/carriers/vehicles/${id}`, { available }),
  deleteVehicle: (id)   => api.delete(`/carriers/vehicles/${id}`),
}

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationsApi = {
  list:    () => api.get('/notifications'),
  readAll: () => api.patch('/notifications/read-all'),
}
