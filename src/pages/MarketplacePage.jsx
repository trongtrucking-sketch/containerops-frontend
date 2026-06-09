import { useState } from 'react'
import { Search, SlidersHorizontal, Package, Weight, Clock, TrendingDown, ChevronRight } from 'lucide-react'
import { useMarketplace, useCreateMatch } from '@/hooks/useQueries'
import { Modal, RoutePill, StatusBadge, Spinner, Empty } from '@/components/ui'
import { ordersApi } from '@/api'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'

const CONTAINER_LABELS = {
  TWENTY_FT: '20ft',
  FORTY_FT:  '40ft',
  FORTY_HC:  '40ft HC',
}

function fmt(n) {
  return n?.toLocaleString('vi-VN') + 'đ'
}

export default function MarketplacePage() {
  const [filters, setFilters] = useState({ page: 1, limit: 20 })
  const [search,  setSearch]  = useState({ from: '', to: '', type: '' })
  const [selected, setSelected] = useState(null)

  const { data, isLoading } = useMarketplace(filters)
  const orders = data?.orders ?? []

  function applySearch() {
    setFilters(f => ({
      ...f,
      fromLocation:  search.from || undefined,
      toLocation:    search.to   || undefined,
      containerType: search.type || undefined,
      page: 1,
    }))
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-xl font-semibold text-ink-primary">Tìm đơn hàng</h1>
        <p className="text-sm text-ink-tertiary mt-0.5">
          {data?.total ?? 0} đơn hàng đang chờ xe
        </p>
      </div>

      {/* Search bar */}
      <div className="card p-4 mb-5">
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-40">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-tertiary" />
            <input
              className="input pl-9"
              placeholder="Điểm đi..."
              value={search.from}
              onChange={e => setSearch(s => ({ ...s, from: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && applySearch()}
            />
          </div>
          <div className="relative flex-1 min-w-40">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-tertiary" />
            <input
              className="input pl-9"
              placeholder="Điểm đến..."
              value={search.to}
              onChange={e => setSearch(s => ({ ...s, to: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && applySearch()}
            />
          </div>
          <select
            className="input w-36"
            value={search.type}
            onChange={e => setSearch(s => ({ ...s, type: e.target.value }))}
          >
            <option value="">Tất cả loại</option>
            <option value="TWENTY_FT">20ft</option>
            <option value="FORTY_FT">40ft</option>
            <option value="FORTY_HC">40ft HC</option>
          </select>
          <button className="btn-primary" onClick={applySearch}>
            <SlidersHorizontal size={14} /> Lọc
          </button>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={24} /></div>
      ) : orders.length === 0 ? (
        <Empty
          icon={Package}
          title="Không tìm thấy đơn hàng phù hợp"
          desc="Thử thay đổi bộ lọc hoặc quay lại sau"
        />
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              onSelect={() => setSelected(order)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.total > data.limit && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            className="btn-secondary"
            disabled={filters.page <= 1}
            onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
          >← Trước</button>
          <span className="flex items-center px-3 text-sm text-ink-secondary">
            Trang {filters.page}
          </span>
          <button
            className="btn-secondary"
            disabled={filters.page * filters.limit >= data.total}
            onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
          >Sau →</button>
        </div>
      )}

      {/* Order detail modal */}
      {selected && (
        <OrderDetailModal
          orderId={selected.id}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}

// ─── Order card ───────────────────────────────────────────────────────────────
function OrderCard({ order, onSelect }) {
  const pickupDate = new Date(order.pickupAt).toLocaleDateString('vi-VN', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className="card-hover p-5 group" onClick={onSelect}>
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-ink-tertiary">{order.id.slice(-8).toUpperCase()}</span>
            <StatusBadge status={order.status} />
            {order._count?.matches > 0 && (
              <span className="badge-yellow">{order._count.matches} request</span>
            )}
          </div>
          <p className="text-sm font-medium text-ink-primary">
            {order.shipper?.companyName || order.shipper?.name}
          </p>
        </div>
        <div className="text-right shrink-0">
          {order.priceOffer ? (
            <>
              <p className="text-lg font-display font-semibold text-brand-600">
                {fmt(order.priceOffer)}
              </p>
              <p className="text-[10px] text-ink-tertiary">Giá đề xuất</p>
            </>
          ) : (
            <p className="text-sm text-ink-tertiary italic">Thương lượng</p>
          )}
        </div>
      </div>

      <RoutePill from={order.fromLocation} to={order.toLocation} />

      <div className="flex flex-wrap gap-2 mt-3">
        <span className="badge-blue">
          <Package size={11} /> {CONTAINER_LABELS[order.containerType]}
        </span>
        <span className="badge-gray">
          <Weight size={11} /> {order.weightTon}T
        </span>
        <span className="badge-gray">
          <Package size={11} /> {order.cargoType}
        </span>
        <span className="badge-gray">
          <Clock size={11} /> {pickupDate}
        </span>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-100">
        <div className="flex items-center gap-1.5 text-xs text-emerald-600">
          <TrendingDown size={12} />
          <span>Cơ hội quay đầu</span>
        </div>
        <span className="text-xs text-ink-tertiary group-hover:text-brand-600 flex items-center gap-1 transition-colors">
          Xem chi tiết <ChevronRight size={13} />
        </span>
      </div>
    </div>
  )
}

// ─── Order detail modal với send request ─────────────────────────────────────
function OrderDetailModal({ orderId, onClose }) {
  const { data, isLoading } = useQuery({
    queryKey: ['orders', orderId],
    queryFn:  () => ordersApi.get(orderId).then(r => r.data),
  })
  const createMatch = useCreateMatch()

  const [priceOffer, setPriceOffer] = useState('')
  const [note, setNote]             = useState('')
  const [sending, setSending]       = useState(false)

  const order = data?.order

  async function handleSend() {
    setSending(true)
    try {
      await createMatch.mutateAsync({
        orderId,
        priceOffer: priceOffer ? parseFloat(priceOffer) : undefined,
        note: note || undefined,
      })
      onClose()
    } finally {
      setSending(false)
    }
  }

  const pickupDate = order
    ? new Date(order.pickupAt).toLocaleString('vi-VN')
    : ''

  return (
    <Modal
      open
      onClose={onClose}
      title="Chi tiết đơn hàng"
      size="lg"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>Đóng</button>
          <button className="btn-primary" onClick={handleSend} disabled={sending}>
            {sending ? <Spinner size={14} className="text-white" /> : '🚛 Gửi yêu cầu nhận đơn'}
          </button>
        </>
      }
    >
      {isLoading ? (
        <div className="flex justify-center py-10"><Spinner size={22} /></div>
      ) : order ? (
        <div className="space-y-5">
          {/* Route */}
          <div className="bg-surface-50 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center pt-1">
                <div className="w-2.5 h-2.5 rounded-full bg-brand-500" />
                <div className="w-px h-10 bg-surface-300 my-1" />
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-[10px] text-ink-tertiary uppercase tracking-wide">Điểm đi</p>
                  <p className="text-sm font-medium text-ink-primary">{order.fromLocation}</p>
                </div>
                <div>
                  <p className="text-[10px] text-ink-tertiary uppercase tracking-wide">Điểm đến</p>
                  <p className="text-sm font-medium text-ink-primary">{order.toLocation}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Loại container', value: CONTAINER_LABELS[order.containerType] },
              { label: 'Trọng tải',      value: `${order.weightTon} tấn` },
              { label: 'Hàng hóa',       value: order.cargoType },
              { label: 'Xuất phát',      value: pickupDate },
            ].map(({ label, value }) => (
              <div key={label} className="bg-surface-50 rounded-xl p-3">
                <p className="text-[10px] text-ink-tertiary uppercase tracking-wide mb-1">{label}</p>
                <p className="text-sm font-medium text-ink-primary">{value}</p>
              </div>
            ))}
          </div>

          {/* Price ref */}
          {order.priceOffer && (
            <div className="flex items-center justify-between px-4 py-3 bg-brand-50 rounded-xl">
              <span className="text-sm text-ink-secondary">Giá chủ hàng đề xuất</span>
              <span className="font-display font-semibold text-brand-600">{fmt(order.priceOffer)}</span>
            </div>
          )}

          <hr className="border-surface-200" />

          {/* Offer form */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-ink-primary">Đề xuất của bạn</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Giá đề xuất (VND)</label>
                <input
                  className="input font-mono"
                  type="number"
                  placeholder={order.priceOffer ?? 'Thương lượng'}
                  value={priceOffer}
                  onChange={e => setPriceOffer(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label">Ghi chú cho chủ hàng</label>
              <textarea
                className="input resize-none"
                rows={2}
                placeholder="VD: Xe sẵn sàng, có thể xuất phát sớm hơn. Hoặc đề xuất ghép chuyến quay đầu..."
                value={note}
                onChange={e => setNote(e.target.value)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
