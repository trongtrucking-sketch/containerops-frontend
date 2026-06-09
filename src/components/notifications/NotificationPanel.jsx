import { useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from '@/api'
import clsx from 'clsx'

const TYPE_ICON = {
  MATCH_REQUEST:    '🚛',
  SHIPPER_CONFIRMED:'✅',
  MATCH_CONFIRMED:  '🎉',
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60_000)
  if (m < 1)  return 'Vừa xong'
  if (m < 60) return `${m} phút trước`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} giờ trước`
  return `${Math.floor(h / 24)} ngày trước`
}

export default function NotificationPanel({ notifications, onClose }) {
  const qc = useQueryClient()

  async function markAllRead() {
    await notificationsApi.readAll()
    qc.invalidateQueries({ queryKey: ['notifications'] })
  }

  return (
    <>
      <div className="fixed inset-0 z-10" onClick={onClose} />
      <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-modal border border-surface-200 z-20 overflow-hidden animate-slide-up">
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-100">
          <p className="text-sm font-semibold text-ink-primary">Thông báo</p>
          <button
            onClick={markAllRead}
            className="text-xs text-brand-600 hover:underline"
          >
            Đọc tất cả
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-surface-100">
          {notifications.length === 0 ? (
            <div className="py-10 text-center text-xs text-ink-tertiary">
              Chưa có thông báo nào
            </div>
          ) : (
            notifications.slice(0, 20).map((n) => (
              <div
                key={n.id}
                className={clsx(
                  'flex gap-3 px-4 py-3',
                  !n.read && 'bg-brand-50/60'
                )}
              >
                <span className="text-lg shrink-0 mt-0.5">
                  {TYPE_ICON[n.type] ?? '🔔'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-ink-primary leading-snug">{n.title}</p>
                  <p className="text-xs text-ink-secondary mt-0.5 leading-snug">{n.body}</p>
                  <p className="text-[10px] text-ink-tertiary mt-1">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && (
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 mt-2" />
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  )
}
