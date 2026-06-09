import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from '@/store/auth'
import AppLayout from '@/components/layout/AppLayout'
import { LoginPage, RegisterPage } from '@/pages/AuthPages'
import MarketplacePage from '@/pages/MarketplacePage'
import IncomingPage from '@/pages/IncomingPage'
import { MyOrdersPage, MyRequestsPage, FleetPage } from '@/pages/OtherPages'
import ReportsPage from '@/pages/ReportsPage'

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: true,
    },
  },
})

function RequireAuth({ children }) {
  const token = useAuthStore(s => s.token)
  return token ? children : <Navigate to="/login" replace />
}

function RequireRole({ role, children }) {
  const user = useAuthStore(s => s.user)
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) {
    return <Navigate to={user.role === 'CARRIER' ? '/marketplace' : '/my-orders'} replace />
  }
  return children
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected */}
          <Route path="/" element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }>
            {/* Carrier routes */}
            <Route path="marketplace" element={
              <RequireRole role="CARRIER"><MarketplacePage /></RequireRole>
            } />
            <Route path="my-requests" element={
              <RequireRole role="CARRIER"><MyRequestsPage /></RequireRole>
            } />
            <Route path="fleet" element={
              <RequireRole role="CARRIER"><FleetPage /></RequireRole>
            } />

            {/* Shipper routes */}
            <Route path="my-orders" element={
              <RequireRole role="SHIPPER"><MyOrdersPage /></RequireRole>
            } />
            <Route path="incoming" element={
              <RequireRole role="SHIPPER"><IncomingPage /></RequireRole>
            } />

            {/* Shared */}
            <Route path="reports" element={<div className="p-6"><p className="text-ink-tertiary">Báo cáo — coming soon</p></div>} />

            {/* Default redirect */}
            <Route index element={<RoleRedirect />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
            borderRadius: '12px',
            border: '0.5px solid #e4e8f3',
            boxShadow: '0 8px 24px -4px rgb(15 22 41 / 0.12)',
          },
          success: { iconTheme: { primary: '#059669', secondary: '#fff' } },
        }}
      />

      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  )
}

function RoleRedirect() {
  const user = useAuthStore(s => s.user)
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'CARRIER' ? '/marketplace' : '/my-orders'} replace />
}
