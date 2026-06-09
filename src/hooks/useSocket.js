import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/store/auth'

let socketInstance = null

export function useSocket() {
  const user      = useAuthStore((s) => s.user)
  const qc        = useQueryClient()
  const connected = useRef(false)

  useEffect(() => {
    if (!user?.id || connected.current) return

    socketInstance = io('/', { path: '/socket.io', transports: ['websocket'] })

    socketInstance.on('connect', () => {
      socketInstance.emit('join', user.id)
      connected.current = true
    })

    socketInstance.on('notification', ({ type }) => {
      // Invalidate queries liên quan để TanStack Query tự refetch
      qc.invalidateQueries({ queryKey: ['notifications'] })

      if (type === 'MATCH_REQUEST') {
        qc.invalidateQueries({ queryKey: ['matches', 'incoming'] })
        toast('📦 Có nhà vận tải muốn nhận đơn của bạn!', { icon: '🚛' })
      }
      if (type === 'SHIPPER_CONFIRMED') {
        qc.invalidateQueries({ queryKey: ['matches', 'mine'] })
        toast.success('Chủ hàng đã chấp nhận! Hãy xác nhận lần cuối.')
      }
      if (type === 'MATCH_CONFIRMED') {
        qc.invalidateQueries({ queryKey: ['matches'] })
        qc.invalidateQueries({ queryKey: ['orders'] })
        toast.success('🎉 Ghép đơn thành công! Thông tin liên hệ đã được chia sẻ.')
      }
    })

    socketInstance.on('disconnect', () => { connected.current = false })

    return () => {
      socketInstance?.disconnect()
      connected.current = false
    }
  }, [user?.id])
}
