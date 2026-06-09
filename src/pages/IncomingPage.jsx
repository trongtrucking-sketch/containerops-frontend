import { useState } from 'react'
import { Inbox, Truck, Star, CheckCircle2, XCircle } from 'lucide-react'
import {
  useIncomingMatches, useShipperConfirm,
  useRejectMatch, useCarrierConfirm
} from '@/hooks/useQueries'
import { Modal, RoutePill, StatusBadge, Spinner, Empty, ContactCard } from '@/components/ui'

function fmt(n) { return n?.toLocaleString('vi-VN') + 'đ' }

export default function IncomingPage() {
  const { data, isLoading } = useIncomingMatches()
  const matches = data?.matches ?? []

  const [confirmTarget, setConfirmTarget] = useState(null) // { match, result }

  const shipperConfirm = useShipperConfirm()
  const reject         = useRejectMatch()

  async function handleAccept(match) {
    await shipperConfirm.mutateAsync(match.id)
  }

  async function handleReject(match) {
    await reject.mutateAsync(match.id)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-xl font-semibold text-ink-primary">Yêu cầu nhận đơn</h1>
        <p className="text-sm text-ink-tertiary mt-0.5">
          {matches.length} yêu cầu đang chờ xử lý
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={24} /></div>
      ) : matches.length === 0 ? (
        <Empty
          icon={Inbox}
          title="Chưa có yêu cầu nào"
          desc="Các nhà vận tải muốn nhận đơn của bạn sẽ hiện ở đây"
        />
      ) : (
        <div className="space-y-4">
          {matches.map(match => (
            <MatchRequestCard
              key={match.id}
              match={match}
              onAccept={() => handleAccept(match)}
              onReject={() => handleReject(match)}
              onViewContact={(result) => setConfirmTarget({ match, result })}
            />
          ))}
        </div>
      )}

      {/* Contact reveal modal */}
      {confirmTarget && (
        <ContactRevealModal
          match={confirmTarget.match}
          result={confirmTarget.result}
          onClose={() => setConfirmTarget(null)}
        />
      )}
    </div>
  )
}

// ─── Match request card ───────────────────────────────────────────────────────
function MatchRequestCard({ match, onAccept, onReject, onViewContact }) {
  const carrier     = match.carrier
  const user        = carrier?.user
  const isPending   = match.status === 'PENDING'
  const isWaiting   = match.status === 'SHIPPER_CONFIRMED'

  const shipperConfirm = useShipperConfirm()
  const reject         = useRejectMatch()
  const carrierConfirm = useCarrierConfirm()

  const accepting = shipperConfirm.isPending
  const rejecting = reject.isPending

  return (
    <div className="card p-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
            <Truck size={18} className="text-brand-600" />
          </div>
          <div>
            <p className="font-medium text-ink-primary text-sm">{user?.companyName || user?.name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Star size={11} className="text-amber-400 fill-amber-400" />
              <span className="text-xs text-ink-tertiary">
                {carrier?.rating?.toFixed(1) ?? '—'} · {carrier?.totalTrips ?? 0} chuyến
              </span>
              <span className="text-ink-disabled">·</span>
              <span className="text-xs text-ink-tertiary">{carrier?.vehicles?.length ?? 0} xe</span>
            </div>
          </div>
        </div>
        <StatusBadge status={match.status} />
      </div>

      {/* Order route */}
      <div className="mb-3">
        <p className="text-[10px] text-ink-tertiary uppercase tracking-wide mb-1.5">Đơn hàng</p>
        <RoutePill from={match.order.fromLocation} to={match.order.toLocation} />
      </div>

      {/* Offer details */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-surface-50 rounded-xl p-3">
          <p className="text-[10px] text-ink-tertiary mb-1">Giá đề xuất</p>
          <p className="text-sm font-semibold text-brand-600">
            {match.priceOffer ? fmt(match.priceOffer) : 'Thương lượng'}
          </p>
        </div>
        {match.estimatedSaving && (
          <div className="bg-emerald-50 rounded-xl p-3">
            <p className="text-[10px] text-emerald-600 mb-1">Tiết kiệm rỗng</p>
            <p className="text-sm font-semibold text-emerald-700">~{fmt(match.estimatedSaving)}</p>
          </div>
        )}
        <div className="bg-surface-50 rounded-xl p-3">
          <p className="text-[10px] text-ink-tertiary mb-1">Đội xe</p>
          <p className="text-sm font-semibold text-ink-primary">{carrier?.fleetSize ?? carrier?.vehicles?.length ?? '—'} xe</p>
        </div>
      </div>

      {/* Note */}
      {match.note && (
        <div className="bg-amber-50 rounded-xl px-4 py-3 mb-4 text-xs text-ink-secondary italic border border-amber-100">
          "{match.note}"
        </div>
      )}

      {/* Actions */}
      {isPending && (
        <div className="flex gap-2">
          <button
            className="btn-primary flex-1"
            onClick={onAccept}
            disabled={accepting}
          >
            {accepting ? <Spinner size={14} className="text-white" /> : <><CheckCircle2 size={14} /> Chấp nhận</>}
          </button>
          <button
            className="btn-danger"
            onClick={onReject}
            disabled={rejecting}
          >
            {rejecting ? <Spinner size={14} /> : <><XCircle size={14} /> Từ chối</>}
          </button>
        </div>
      )}

      {isWaiting && (
        <div className="flex items-center gap-2 px-4 py-3 bg-blue-50 rounded-xl text-sm text-blue-700">
          <Spinner size={14} className="text-blue-500" />
          Đã gửi xác nhận — chờ nhà vận tải phản hồi lần cuối
        </div>
      )}
    </div>
  )
}

// ─── Contact reveal modal (sau khi CONFIRMED) ─────────────────────────────────
function ContactRevealModal({ match, result, onClose }) {
  return (
    <Modal open onClose={onClose} title="🎉 Ghép đơn thành công!" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-ink-secondary">
          Đơn hàng đã được ghép thành công. Liên hệ nhà vận tải để phối hợp xuất phát.
        </p>
        <ContactCard
          label="Nhà vận tải"
          name={result?.carrierContact?.name}
          company={result?.carrierContact?.company}
          phone={result?.carrierContact?.phone}
          zalo={result?.carrierContact?.zalo}
        />
      </div>
    </Modal>
  )
}
