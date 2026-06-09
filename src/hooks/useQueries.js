import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi, matchesApi, notificationsApi, carriersApi } from '@/api'
import toast from 'react-hot-toast'

// ─── Orders ───────────────────────────────────────────────────────────────────
export function useMarketplace(filters) {
  return useQuery({
    queryKey: ['orders', 'marketplace', filters],
    queryFn:  () => ordersApi.marketplace(filters).then(r => r.data),
    staleTime: 30_000,
  })
}

export function useMyOrders() {
  return useQuery({
    queryKey: ['orders', 'mine'],
    queryFn:  () => ordersApi.mine().then(r => r.data),
  })
}

export function useOrder(id) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn:  () => ordersApi.get(id).then(r => r.data),
    enabled:  !!id,
  })
}

export function useCreateOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => ordersApi.create(data).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Đơn hàng đã được tạo!')
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Tạo đơn thất bại'),
  })
}

export function useCancelOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => ordersApi.cancel(id).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Đã huỷ đơn hàng')
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Huỷ thất bại'),
  })
}

// ─── Matches ──────────────────────────────────────────────────────────────────
export function useIncomingMatches() {
  return useQuery({
    queryKey: ['matches', 'incoming'],
    queryFn:  () => matchesApi.incoming().then(r => r.data),
    refetchInterval: 60_000, // poll mỗi 1 phút (backup cho Socket.io)
  })
}

export function useMyMatches() {
  return useQuery({
    queryKey: ['matches', 'mine'],
    queryFn:  () => matchesApi.mine().then(r => r.data),
  })
}

export function useCreateMatch() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => matchesApi.create(data).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders', 'marketplace'] })
      qc.invalidateQueries({ queryKey: ['matches', 'mine'] })
      toast.success('Đã gửi yêu cầu nhận đơn!')
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Gửi thất bại'),
  })
}

export function useShipperConfirm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => matchesApi.shipperConfirm(id).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matches'] })
      toast.success('Đã gửi xác nhận đến nhà vận tải!')
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Xác nhận thất bại'),
  })
}

export function useCarrierConfirm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => matchesApi.carrierConfirm(id).then(r => r.data),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['matches'] })
      qc.invalidateQueries({ queryKey: ['orders'] })
      toast.success('🎉 Ghép đơn thành công!')
      return data
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Xác nhận thất bại'),
  })
}

export function useRejectMatch() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => matchesApi.reject(id).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matches'] })
      toast('Đã từ chối yêu cầu')
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Thao tác thất bại'),
  })
}

// ─── Notifications ────────────────────────────────────────────────────────────
export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn:  () => notificationsApi.list().then(r => r.data),
    refetchInterval: 120_000,
  })
}

// ─── Carrier profile ──────────────────────────────────────────────────────────
export function useCarrierProfile() {
  return useQuery({
    queryKey: ['carrier', 'profile'],
    queryFn:  () => carriersApi.profile().then(r => r.data),
  })
}
