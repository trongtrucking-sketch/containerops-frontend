import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Store, FileText, Send, Inbox, Bell, Truck, BarChart3,
  LogOut, ChevronDown, Menu, X
} from 'lucide-react'
import clsx from 'clsx'
import { useAuthStore } from '@/store/auth'
import { useSocket } from '@/hooks/useSocket'
import { useNotifications } from '@/hooks/useQueries'
import NotificationPanel from '@/components/notifications/NotificationPanel'

const CARRIER_NAV = [
  { to: '/marketplace', icon: Store,     label: 'Tìm đơn hàng' },
  { to: '/my-requests', icon: Send,      label: 'Request đã gửi' },
  { to: '/fleet',       icon: Truck,     label: 'Đội xe' },
]
const SHIPPER_NAV = [
  { to: '/my-orders',   icon: FileText,  label: 'Đơn hàng của tôi' },
  { to: '/incoming',    icon: Inbox,     label: 'Yêu cầu vào' },
]

export default function AppLayout() {
  const { user, logout }    = useAuthStore()
  const navigate            = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen]     = useState(false)

  // Kết nối Socket.io realtime
  useSocket()

  const { data: notifData } = useNotifications()
  const unread = notifData?.notifications?.filter(n => !n.read).length ?? 0

  const nav = user?.role === 'CARRIER' ? CARRIER_NAV : SHIPPER_NAV

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-surface-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-ink-primary/20 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed lg:relative z-30 flex flex-col h-full w-60 bg-white border-r border-surface-200',
          'transition-transform duration-300 ease-out',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-surface-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center shrink-0">
              <Truck size={15} className="text-white" />
            </div>
            <div>
              <p className="font-display font-semibold text-sm text-ink-primary leading-none">ContainerOps</p>
              <p className="text-[10px] text-ink-tertiary mt-0.5 uppercase tracking-wider">
                {user?.role === 'CARRIER' ? 'Nhà vận tải' : 'Chủ hàng'}
              </p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="section-title px-2 mb-2">
            {user?.role === 'CARRIER' ? 'Marketplace' : 'Đơn hàng'}
          </p>
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150',
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-medium'
                    : 'text-ink-secondary hover:bg-surface-100 hover:text-ink-primary'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={isActive ? 'text-brand-600' : ''} />
                  {label}
                </>
              )}
            </NavLink>
          ))}

          <div className="pt-3 mt-3 border-t border-surface-100">
            <p className="section-title px-2 mb-2">Khác</p>
            <NavLink
              to="/reports"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all',
                  isActive ? 'bg-brand-50 text-brand-700 font-medium' : 'text-ink-secondary hover:bg-surface-100'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <BarChart3 size={16} className={isActive ? 'text-brand-600' : ''} />
                  Báo cáo
                </>
              )}
            </NavLink>
          </div>
        </nav>

        {/* User card */}
        <div className="px-3 py-3 border-t border-surface-100">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-surface-50 transition-colors group">
            <div className="w-8 h-8 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
              <span className="text-xs font-semibold text-brand-700">
                {user?.name?.charAt(0)?.toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-ink-primary truncate">{user?.name}</p>
              <p className="text-[10px] text-ink-tertiary truncate">{user?.companyName || user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-ink-tertiary hover:text-red-500"
              title="Đăng xuất"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center justify-between px-5 py-3 bg-white border-b border-surface-200 shrink-0">
          <button
            className="lg:hidden btn-ghost p-2 -ml-2"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={18} />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-1">
            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative w-9 h-9 flex items-center justify-center rounded-xl text-ink-secondary hover:bg-surface-100 transition-colors"
              >
                <Bell size={17} />
                {unread > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse-dot" />
                )}
              </button>
              {notifOpen && (
                <NotificationPanel
                  notifications={notifData?.notifications ?? []}
                  onClose={() => setNotifOpen(false)}
                />
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
