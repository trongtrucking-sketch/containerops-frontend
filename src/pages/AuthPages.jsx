import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Truck, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { authApi, otpApi } from '@/api'
import { useAuthStore } from '@/store/auth'
import { Field, Spinner } from '@/components/ui'

export function LoginPage() {
  const navigate = useNavigate()
  const setAuth  = useAuthStore(s => s.setAuth)
  const [form, setForm]   = useState({ email: '', password: '' })
  const [show, setShow]   = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await authApi.login(form)
      setAuth(data.token, data.user)
      navigate(data.user.role === 'CARRIER' ? '/marketplace' : '/my-orders')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Đăng nhập thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Đăng nhập">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Email">
          <input
            className="input"
            type="email"
            placeholder="you@company.com"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            required
            autoFocus
          />
        </Field>

        <Field label="Mật khẩu">
          <div className="relative">
            <input
              className="input pr-10"
              type={show ? 'text' : 'password'}
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-tertiary hover:text-ink-secondary"
            >
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </Field>

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? <Spinner size={15} className="text-white" /> : 'Đăng nhập'}
        </button>
      </form>

      <p className="text-center text-sm text-ink-tertiary mt-5">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="text-brand-600 font-medium hover:underline">
          Đăng ký
        </Link>
      </p>
    </AuthShell>
  )
}

// ─── Register ─────────────────────────────────────────────────────────────────
export function RegisterPage() {
  const navigate = useNavigate()
  const setAuth  = useAuthStore(s => s.setAuth)

  const [step, setStep]   = useState(1) // 1=form, 2=otp, 3=done
  const [form, setForm]   = useState({
    email: '', password: '', name: '', companyName: '',
    phone: '', role: 'CARRIER'
  })
  const [otp, setOtp]     = useState('')
  const [loading, setLoading] = useState(false)
  const [otpSent, setOtpSent] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function sendOtp() {
    if (!form.phone) return toast.error('Vui lòng nhập số điện thoại')
    setLoading(true)
    try {
      const { data } = await otpApi.send(form.phone)
      setOtpSent(true)
      setStep(2)
      // Dev mode: hiện code luôn
      if (data._devCode) toast(`🔑 DEV OTP: ${data._devCode}`, { duration: 20000 })
      else toast.success('Đã gửi OTP đến ' + form.phone)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gửi OTP thất bại')
    } finally {
      setLoading(false)
    }
  }

  async function verifyAndRegister() {
    setLoading(true)
    try {
      // 1. Verify OTP
      await otpApi.verifyAnonymous(form.phone, otp)
      // 2. Register
      const { data } = await authApi.register(form)
      setAuth(data.token, data.user)
      toast.success('Đăng ký thành công!')
      navigate(data.user.role === 'CARRIER' ? '/marketplace' : '/my-orders')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Đăng ký thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Tạo tài khoản" wide>
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {['Thông tin', 'Xác minh SĐT'].map((s, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold shrink-0 ${
              step > i + 1 ? 'bg-emerald-500 text-white' :
              step === i + 1 ? 'bg-brand-600 text-white' :
              'bg-surface-200 text-ink-tertiary'
            }`}>
              {step > i + 1 ? '✓' : i + 1}
            </div>
            <span className={`text-xs ${step === i + 1 ? 'text-ink-primary font-medium' : 'text-ink-tertiary'}`}>
              {s}
            </span>
            {i < 1 && <div className="flex-1 h-px bg-surface-200" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { v: 'CARRIER', label: '🚛 Nhà vận tải', desc: 'Tôi có xe, muốn nhận đơn' },
              { v: 'SHIPPER', label: '📦 Chủ hàng',    desc: 'Tôi cần tìm xe vận chuyển' },
            ].map(({ v, label, desc }) => (
              <button
                key={v}
                type="button"
                onClick={() => set('role', v)}
                className={`p-3 rounded-2xl border-2 text-left transition-all ${
                  form.role === v
                    ? 'border-brand-500 bg-brand-50'
                    : 'border-surface-200 hover:border-surface-300'
                }`}
              >
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-ink-tertiary mt-0.5">{desc}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Họ tên">
              <input className="input" placeholder="Nguyễn Văn A" value={form.name}
                onChange={e => set('name', e.target.value)} required />
            </Field>
            <Field label="Tên công ty (tuỳ chọn)">
              <input className="input" placeholder="Công ty TNHH..." value={form.companyName}
                onChange={e => set('companyName', e.target.value)} />
            </Field>
          </div>

          <Field label="Email">
            <input className="input" type="email" placeholder="you@company.com" value={form.email}
              onChange={e => set('email', e.target.value)} required />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Số điện thoại">
              <input className="input" type="tel" placeholder="0901234567" value={form.phone}
                onChange={e => set('phone', e.target.value)} required />
            </Field>
            <Field label="Mật khẩu">
              <input className="input" type="password" placeholder="Tối thiểu 8 ký tự" value={form.password}
                onChange={e => set('password', e.target.value)} required />
            </Field>
          </div>

          <button type="button" className="btn-primary w-full" onClick={sendOtp} disabled={loading}>
            {loading ? <Spinner size={15} className="text-white" /> : 'Tiếp tục →'}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="text-center py-2">
            <p className="text-4xl mb-3">📱</p>
            <p className="text-sm text-ink-secondary">
              Nhập mã 6 chữ số đã gửi đến<br />
              <strong className="text-ink-primary">{form.phone}</strong>
            </p>
          </div>

          <Field label="Mã OTP">
            <input
              className="input text-center text-2xl font-mono tracking-[0.5em] py-4"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              autoFocus
            />
          </Field>

          <button
            className="btn-primary w-full"
            onClick={verifyAndRegister}
            disabled={otp.length < 6 || loading}
          >
            {loading ? <Spinner size={15} className="text-white" /> : 'Xác minh & Đăng ký'}
          </button>

          <div className="flex items-center justify-between">
            <button
              type="button"
              className="text-xs text-ink-tertiary hover:text-ink-secondary"
              onClick={() => setStep(1)}
            >
              ← Quay lại
            </button>
            <button
              type="button"
              className="text-xs text-brand-600 hover:underline"
              onClick={sendOtp}
              disabled={loading}
            >
              Gửi lại OTP
            </button>
          </div>
        </div>
      )}

      <p className="text-center text-sm text-ink-tertiary mt-5">
        Đã có tài khoản?{' '}
        <Link to="/login" className="text-brand-600 font-medium hover:underline">Đăng nhập</Link>
      </p>
    </AuthShell>
  )
}

// ─── Shell ────────────────────────────────────────────────────────────────────
function AuthShell({ title, children, wide }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-surface-50 via-white to-brand-50">
      <div className={`w-full ${wide ? 'max-w-lg' : 'max-w-sm'} animate-slide-up`}>
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-brand-600 flex items-center justify-center mb-3 shadow-float">
            <Truck size={22} className="text-white" />
          </div>
          <p className="font-display text-xl font-semibold text-ink-primary">ContainerOps</p>
        </div>

        <div className="card px-8 py-7">
          <h1 className="font-display text-lg font-semibold text-ink-primary mb-6">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  )
}
