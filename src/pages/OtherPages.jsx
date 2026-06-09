import { useState } from 'react'
import { Plus, FileText, Send, Truck, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react'
import { useMyOrders, useCreateOrder, useCancelOrder, useMyMatches, useCarrierConfirm, useCarrierProfile } from '@/hooks/useQueries'
import { carriersApi } from '@/api'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { Modal, RoutePill, StatusBadge, Spinner, Empty, StatCard, ContactCard, Field } from '@/components/ui'
import toast from 'react-hot-toast'

function fmt(n) { return n?.toLocaleString('vi-VN') + 'đ' }

const CONTAINER_LABELS = { TWENTY_FT: '20ft', FORTY_FT: '40ft', FORTY_HC: '40ft HC' }

// ─── MY ORDERS (Shipper) ──────────────────────────────────────────────────────
export function MyOrdersPage() {
  const { data, isLoading } = useMyOrders()
  const cancelOrder         = useCancelOrder()
  const [showCreate, setShowCreate] = useState(false)

  const orders = data?.orders ?? []
  const open   = orders.filter(o => o.status === 'OPEN').length
  const done   = orders.filter(o => o.status === 'CONFIRMED').length

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink-primary">Đơn hàng của tôi</h1>
          <p className="text-sm text-ink-tertiary mt-0.5">{orders.length} tổng đơn</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> Tạo đơn hàng
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="Đang tìm xe"  value={open}          accent="text-amber-600" />
        <StatCard label="Đã xác nhận"  value={done}          accent="text-emerald-600" />
        <StatCard label="Tổng đơn"     value={orders.length} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={24} /></div>
      ) : orders.length === 0 ? (
        <Empty
          icon={FileText}
          title="Chưa có đơn hàng nào"
          desc="Tạo đơn hàng để tìm nhà vận tải"
          action={<button className="btn-primary mt-2" onClick={() => setShowCreate(true)}><Plus size={14} /> Tạo đơn hàng</button>}
        />
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order.id} className="card p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <span className="font-mono text-xs text-ink-tertiary">{order.id.slice(-8).toUpperCase()}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge status={order.status} />
                    {order.matches?.length > 0 && (
                      <span className="badge-yellow">{order.matches.length} request</span>
                    )}
                  </div>
                </div>
                {order.priceOffer && (
                  <p className="font-display font-semibold text-brand-600">{fmt(order.priceOffer)}</p>
                )}
              </div>

              <RoutePill from={order.fromLocation} to={order.toLocation} />

              <div className="flex gap-2 mt-3 flex-wrap">
                <span className="badge-blue">{CONTAINER_LABELS[order.containerType]}</span>
                <span className="badge-gray">{order.weightTon}T</span>
                <span className="badge-gray">{order.cargoType}</span>
                <span className="badge-gray">
                  {new Date(order.pickupAt).toLocaleDateString('vi-VN')}
                </span>
              </div>

              {/* Confirmed: hiện contact carrier */}
              {order.status === 'CONFIRMED' && order.matches?.find(m => m.status === 'CONFIRMED') && (
                <div className="mt-4 pt-4 border-t border-surface-100">
                  {(() => {
                    const m = order.matches.find(m => m.status === 'CONFIRMED')
                    return (
                      <ContactCard
                        label="Nhà vận tải"
                        name={m?.carrier?.user?.name}
                        company={m?.carrier?.user?.companyName}
                        phone={m?.carrier?.user?.phone}
                        zalo={m?.carrier?.user?.zaloId}
                      />
                    )
                  })()}
                </div>
              )}

              {order.status === 'OPEN' && (
                <div className="mt-3 flex justify-end">
                  <button
                    className="btn-danger btn-sm"
                    onClick={() => cancelOrder.mutate(order.id)}
                  >
                    Huỷ đơn
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <CreateOrderModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  )
}

// ─── MY REQUESTS (Carrier) ────────────────────────────────────────────────────
export function MyRequestsPage() {
  const { data, isLoading } = useMyMatches()
  const carrierConfirm      = useCarrierConfirm()
  const [confirmedResult, setConfirmedResult] = useState(null)

  const matches   = data?.matches ?? []
  const pending   = matches.filter(m => m.status === 'PENDING').length
  const confirmed = matches.filter(m => m.status === 'CONFIRMED').length

  async function handleCarrierConfirm(matchId) {
    const result = await carrierConfirm.mutateAsync(matchId)
    setConfirmedResult(result)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-xl font-semibold text-ink-primary">Request đã gửi</h1>
        <p className="text-sm text-ink-tertiary mt-0.5">{matches.length} tổng request</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="Chờ xác nhận" value={pending}   accent="text-amber-600" />
        <StatCard label="Đã ghép đơn"  value={confirmed} accent="text-emerald-600" />
        <StatCard label="Tổng gửi"     value={matches.length} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={24} /></div>
      ) : matches.length === 0 ? (
        <Empty
          icon={Send}
          title="Chưa gửi request nào"
          desc="Tìm đơn hàng phù hợp trong Marketplace"
        />
      ) : (
        <div className="space-y-3">
          {matches.map(match => (
            <div key={match.id} className="card p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-xs text-ink-tertiary font-mono mb-1">
                    {match.order.id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-sm font-medium text-ink-primary">
                    {match.order.shipper?.companyName || match.order.shipper?.name}
                  </p>
                </div>
                <StatusBadge status={match.status} />
              </div>

              <RoutePill from={match.order.fromLocation} to={match.order.toLocation} />

              <div className="flex gap-3 mt-3 flex-wrap">
                {match.priceOffer && (
                  <span className="badge-blue">Đề xuất: {fmt(match.priceOffer)}</span>
                )}
                {match.estimatedSaving && (
                  <span className="badge-green">Tiết kiệm ~{fmt(match.estimatedSaving)}</span>
                )}
              </div>

              {/* Shipper confirmed → carrier cần xác nhận lần cuối */}
              {match.status === 'SHIPPER_CONFIRMED' && (
                <div className="mt-4 pt-4 border-t border-surface-100">
                  <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                    <p className="text-sm text-amber-700 font-medium">Chủ hàng đã chấp nhận! Xác nhận để hoàn tất.</p>
                    <button
                      className="btn-primary btn-sm"
                      onClick={() => handleCarrierConfirm(match.id)}
                      disabled={carrierConfirm.isPending}
                    >
                      {carrierConfirm.isPending ? <Spinner size={13} className="text-white" /> : 'Xác nhận'}
                    </button>
                  </div>
                </div>
              )}

              {/* Confirmed: hiện contact shipper */}
              {match.status === 'CONFIRMED' && confirmedResult?.shipperContact && (
                <div className="mt-4 pt-4 border-t border-surface-100">
                  <ContactCard
                    label="Chủ hàng"
                    name={confirmedResult.shipperContact.name}
                    company={confirmedResult.shipperContact.company}
                    phone={confirmedResult.shipperContact.phone}
                    zalo={confirmedResult.shipperContact.zalo}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {confirmedResult && (
        <Modal open onClose={() => setConfirmedResult(null)} title="🎉 Ghép đơn thành công!" size="sm">
          <div className="space-y-3">
            <p className="text-sm text-ink-secondary">Liên hệ chủ hàng để phối hợp lịch xuất phát.</p>
            <ContactCard
              label="Chủ hàng"
              name={confirmedResult.shipperContact?.name}
              company={confirmedResult.shipperContact?.company}
              phone={confirmedResult.shipperContact?.phone}
              zalo={confirmedResult.shipperContact?.zalo}
            />
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── FLEET (Carrier vehicles) ─────────────────────────────────────────────────
export function FleetPage() {
  const { data, isLoading } = useCarrierProfile()
  const qc = useQueryClient()
  const [showAdd, setShowAdd] = useState(false)

  const toggleMutation = useMutation({
    mutationFn: ({ id, available }) => carriersApi.toggleVehicle(id, available),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['carrier', 'profile'] }),
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => carriersApi.deleteVehicle(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['carrier', 'profile'] })
      toast.success('Đã xoá xe')
    },
  })

  const vehicles = data?.carrier?.vehicles ?? []

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink-primary">Đội xe</h1>
          <p className="text-sm text-ink-tertiary mt-0.5">{vehicles.length} phương tiện</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={15} /> Thêm xe
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={24} /></div>
      ) : vehicles.length === 0 ? (
        <Empty
          icon={Truck}
          title="Chưa có xe nào"
          desc="Thêm phương tiện để nhận đơn hàng"
          action={<button className="btn-primary mt-2" onClick={() => setShowAdd(true)}><Plus size={14} /> Thêm xe</button>}
        />
      ) : (
        <div className="space-y-3">
          {vehicles.map(v => (
            <div key={v.id} className="card p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-surface-100 flex items-center justify-center shrink-0">
                <Truck size={18} className="text-ink-tertiary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-mono font-medium text-sm text-ink-primary">{v.plateNumber}</p>
                <p className="text-xs text-ink-tertiary mt-0.5">
                  {CONTAINER_LABELS[v.containerType]} · {v.maxWeight}T
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleMutation.mutate({ id: v.id, available: !v.available })}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl transition-colors ${
                    v.available
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-surface-100 text-ink-tertiary hover:bg-surface-200'
                  }`}
                >
                  {v.available ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                  {v.available ? 'Sẵn sàng' : 'Bận'}
                </button>
                <button
                  onClick={() => deleteMutation.mutate(v.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-xl text-ink-tertiary hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddVehicleModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  )
}

// ─── Create Order Modal ───────────────────────────────────────────────────────
function CreateOrderModal({ open, onClose }) {
  const createOrder = useCreateOrder()
  const [form, setForm] = useState({
    fromLocation: '', toLocation: '',
    containerType: 'FORTY_FT', weightTon: '',
    cargoType: '', cargoDesc: '',
    pickupAt: '', priceOffer: '',
    contactPhone: '', contactZalo: ''
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit() {
    await createOrder.mutateAsync({
      ...form,
      weightTon: parseFloat(form.weightTon),
      priceOffer: form.priceOffer ? parseFloat(form.priceOffer) : undefined,
      pickupAt: new Date(form.pickupAt).toISOString(),
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo đơn hàng mới"
      size="lg"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>Huỷ</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={createOrder.isPending}>
            {createOrder.isPending ? <Spinner size={14} className="text-white" /> : 'Tạo đơn'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Điểm đi *">
            <input className="input" placeholder="Cảng Cát Lái, Q.2" value={form.fromLocation}
              onChange={e => set('fromLocation', e.target.value)} />
          </Field>
          <Field label="Điểm đến *">
            <input className="input" placeholder="KCN VSIP II, Bình Dương" value={form.toLocation}
              onChange={e => set('toLocation', e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Loại container *">
            <select className="input" value={form.containerType} onChange={e => set('containerType', e.target.value)}>
              <option value="TWENTY_FT">20ft</option>
              <option value="FORTY_FT">40ft</option>
              <option value="FORTY_HC">40ft HC</option>
            </select>
          </Field>
          <Field label="Trọng tải (tấn) *">
            <input className="input" type="number" placeholder="18" value={form.weightTon}
              onChange={e => set('weightTon', e.target.value)} />
          </Field>
          <Field label="Giá đề xuất (VND)">
            <input className="input font-mono" type="number" placeholder="4500000" value={form.priceOffer}
              onChange={e => set('priceOffer', e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Loại hàng hóa *">
            <input className="input" placeholder="Linh kiện điện tử" value={form.cargoType}
              onChange={e => set('cargoType', e.target.value)} />
          </Field>
          <Field label="Thời gian lấy hàng *">
            <input className="input" type="datetime-local" value={form.pickupAt}
              onChange={e => set('pickupAt', e.target.value)} />
          </Field>
        </div>
        <hr className="border-surface-100" />
        <p className="text-xs font-medium text-ink-secondary">
          Thông tin liên hệ (hiển thị sau khi ghép thành công)
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Số điện thoại *">
            <input className="input" type="tel" placeholder="0901234567" value={form.contactPhone}
              onChange={e => set('contactPhone', e.target.value)} />
          </Field>
          <Field label="Zalo (tuỳ chọn)">
            <input className="input" placeholder="0901234567" value={form.contactZalo}
              onChange={e => set('contactZalo', e.target.value)} />
          </Field>
        </div>
      </div>
    </Modal>
  )
}

// ─── Add Vehicle Modal ────────────────────────────────────────────────────────
function AddVehicleModal({ open, onClose }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ plateNumber: '', containerType: 'FORTY_FT', maxWeight: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const mutation = useMutation({
    mutationFn: (data) => carriersApi.addVehicle(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['carrier', 'profile'] })
      toast.success('Đã thêm xe')
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Thêm xe thất bại'),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Thêm xe mới"
      size="sm"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>Huỷ</button>
          <button className="btn-primary" onClick={() => mutation.mutate({ ...form, maxWeight: parseFloat(form.maxWeight) })}
            disabled={mutation.isPending}>
            {mutation.isPending ? <Spinner size={14} className="text-white" /> : 'Thêm xe'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Biển số xe *">
          <input className="input font-mono uppercase" placeholder="51C-12345" value={form.plateNumber}
            onChange={e => set('plateNumber', e.target.value.toUpperCase())} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Loại container">
            <select className="input" value={form.containerType} onChange={e => set('containerType', e.target.value)}>
              <option value="TWENTY_FT">20ft</option>
              <option value="FORTY_FT">40ft</option>
              <option value="FORTY_HC">40ft HC</option>
            </select>
          </Field>
          <Field label="Tải trọng tối đa (tấn)">
            <input className="input" type="number" placeholder="24" value={form.maxWeight}
              onChange={e => set('maxWeight', e.target.value)} />
          </Field>
        </div>
      </div>
    </Modal>
  )
}
