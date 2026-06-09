import { clsx } from 'clsx'
import { X, Loader2 } from 'lucide-react'

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 16, className }) {
  return (
    <Loader2
      size={size}
      className={clsx('animate-spin text-ink-tertiary', className)}
    />
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────
export function Empty({ icon: Icon, title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-surface-100 flex items-center justify-center mb-4">
          <Icon size={24} className="text-ink-tertiary" />
        </div>
      )}
      <p className="text-sm font-medium text-ink-secondary mb-1">{title}</p>
      {desc && <p className="text-xs text-ink-tertiary mb-4">{desc}</p>}
      {action}
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  if (!open) return null
  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl' }
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className="absolute inset-0 bg-ink-primary/25 backdrop-blur-sm animate-fade-in" />
      <div
        className={clsx(
          'relative w-full bg-white rounded-3xl shadow-modal animate-slide-up overflow-hidden',
          widths[size]
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200">
          <h2 className="font-display text-base font-semibold text-ink-primary">{title}</h2>
          {onClose && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-ink-tertiary hover:bg-surface-100 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-surface-100 flex items-center justify-end gap-2 bg-surface-50">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Field ────────────────────────────────────────────────────────────────────
export function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="label">{label}</label>}
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

// ─── Stat card ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, accent }) {
  return (
    <div className="card px-5 py-4">
      <p className="text-xs text-ink-tertiary mb-1">{label}</p>
      <p className={clsx('text-2xl font-display font-semibold', accent ?? 'text-ink-primary')}>
        {value}
      </p>
      {sub && <p className="text-xs text-ink-tertiary mt-0.5">{sub}</p>}
    </div>
  )
}

// ─── Contact reveal card ─────────────────────────────────────────────────────
export function ContactCard({ name, company, phone, zalo, label }) {
  return (
    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
      {label && <p className="text-xs font-medium text-emerald-700 mb-2 uppercase tracking-wide">{label}</p>}
      <p className="font-medium text-ink-primary">{name}</p>
      {company && <p className="text-xs text-ink-tertiary mb-2">{company}</p>}
      <div className="flex items-center gap-3 mt-2 flex-wrap">
        <a
          href={`tel:${phone}`}
          className="flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
        >
          📞 {phone}
        </a>
        {zalo && (
          <span className="text-sm text-ink-secondary">
            Zalo: <strong>{zalo}</strong>
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Route pill ───────────────────────────────────────────────────────────────
export function RoutePill({ from, to }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="px-3 py-1 rounded-xl bg-surface-100 font-medium text-ink-primary truncate max-w-[160px]">
        {from}
      </span>
      <span className="text-ink-disabled shrink-0">→</span>
      <span className="px-3 py-1 rounded-xl bg-brand-50 font-medium text-brand-700 truncate max-w-[160px]">
        {to}
      </span>
    </div>
  )
}

// ─── Status badge map ─────────────────────────────────────────────────────────
const STATUS_MAP = {
  OPEN:             { label: 'Đang tìm xe',   cls: 'badge-yellow' },
  MATCHED:          { label: 'Đã match',       cls: 'badge-blue' },
  CONFIRMED:        { label: 'Đã xác nhận',   cls: 'badge-green' },
  IN_TRANSIT:       { label: 'Đang vận chuyển', cls: 'badge-blue' },
  COMPLETED:        { label: 'Hoàn thành',    cls: 'badge-green' },
  CANCELLED:        { label: 'Đã huỷ',        cls: 'badge-gray' },
  PENDING:          { label: 'Chờ xác nhận',  cls: 'badge-yellow' },
  SHIPPER_CONFIRMED:{ label: 'Shipper đồng ý', cls: 'badge-blue' },
  REJECTED:         { label: 'Từ chối',        cls: 'badge-red' },
}

export function StatusBadge({ status }) {
  const s = STATUS_MAP[status] ?? { label: status, cls: 'badge-gray' }
  return <span className={s.cls}>{s.label}</span>
}
