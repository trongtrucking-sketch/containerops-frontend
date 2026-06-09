import { TrendingDown, Truck, Package, DollarSign } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { useMyOrders, useMyMatches } from '@/hooks/useQueries'
import { StatCard } from '@/components/ui'

function fmt(n) { return (n ?? 0).toLocaleString('vi-VN') + 'đ' }

export default function ReportsPage() {
  const user    = useAuthStore(s => s.user)
  const isCarrier = user?.role === 'CARRIER'

  const { data: ordersData  } = useMyOrders()
  const { data: matchesData } = useMyMatches()

  const orders  = ordersData?.orders  ?? []
  const matches = matchesData?.matches ?? []

  // Tính toán từ data thật
  const confirmedMatches = matches.filter(m => m.status === 'CONFIRMED')
  const totalSaving = confirmedMatches.reduce((s, m) => s + (m.estimatedSaving ?? 0), 0)
  const successRate = matches.length
    ? Math.round((confirmedMatches.length / matches.length) * 100)
    : 0

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-xl font-semibold text-ink-primary">Báo cáo</h1>
        <p className="text-sm text-ink-tertiary mt-0.5">Tổng hợp hoạt động của bạn</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {isCarrier ? (
          <>
            <StatCard label="Request đã gửi"   value={matches.length} />
            <StatCard label="Đơn đã ghép"       value={confirmedMatches.length} accent="text-emerald-600" />
            <StatCard label="Tỷ lệ thành công"  value={`${successRate}%`} accent="text-brand-600" />
            <StatCard label="Tiết kiệm tích luỹ" value={fmt(totalSaving)} accent="text-emerald-600" />
          </>
        ) : (
          <>
            <StatCard label="Tổng đơn hàng"     value={orders.length} />
            <StatCard label="Đã ghép thành công" value={orders.filter(o => o.status === 'CONFIRMED').length} accent="text-emerald-600" />
            <StatCard label="Đang tìm xe"        value={orders.filter(o => o.status === 'OPEN').length} accent="text-amber-600" />
            <StatCard label="Đã huỷ"             value={orders.filter(o => o.status === 'CANCELLED').length} accent="text-red-500" />
          </>
        )}
      </div>

      <div className="card p-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center mx-auto mb-3">
          <TrendingDown size={22} className="text-brand-600" />
        </div>
        <p className="font-medium text-ink-primary mb-1">Biểu đồ chi tiết</p>
        <p className="text-sm text-ink-tertiary">
          Biểu đồ doanh thu, tỷ lệ ghép đơn và tiết kiệm chi phí theo tháng sẽ có trong phiên bản tiếp theo.
        </p>
      </div>
    </div>
  )
}
