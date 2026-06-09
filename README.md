# ContainerOps — Frontend

React + Vite + Tailwind CSS + TanStack Query

---

## Cài đặt & chạy

```bash
cd frontend
npm install
cp .env.example .env
npm run dev        # chạy tại http://localhost:5173
```

> Backend phải đang chạy ở `:3001`. Vite tự proxy `/api` và `/socket.io`.

---

## Cấu trúc

```
src/
├── api/
│   └── index.js          Axios instance + tất cả API calls
├── store/
│   └── auth.js           Zustand — lưu token + user (persist localStorage)
├── hooks/
│   ├── useQueries.js     TanStack Query hooks cho mọi API
│   └── useSocket.js      Socket.io realtime notifications
├── components/
│   ├── ui/               Button, Modal, Badge, Card, Spinner, ContactCard...
│   ├── layout/           AppLayout (sidebar + topbar)
│   └── notifications/    NotificationPanel dropdown
└── pages/
    ├── AuthPages.jsx      Login + Register (với OTP flow)
    ├── MarketplacePage.jsx Carrier: tìm đơn + gửi request
    ├── IncomingPage.jsx   Shipper: duyệt request vào
    ├── OtherPages.jsx     MyOrders, MyRequests, Fleet
    └── ReportsPage.jsx    Báo cáo
```

---

## Flow người dùng

### Carrier (Nhà vận tải)
```
Đăng ký → Verify SĐT (OTP) → Thêm xe → Marketplace
→ Tìm đơn → Gửi request + đề xuất giá
→ Chờ shipper → Xác nhận lần cuối → Nhận SĐT chủ hàng
```

### Shipper (Chủ hàng)
```
Đăng ký → Verify SĐT (OTP) → Tạo đơn hàng
→ Xem request vào → Chấp nhận carrier
→ Chờ carrier xác nhận → Nhận SĐT nhà vận tải
```

---

## Realtime

Sau khi login, app tự kết nối Socket.io và join room `user:{id}`.

| Event backend gửi    | Hành động frontend               |
|----------------------|----------------------------------|
| `MATCH_REQUEST`      | Toast + refetch incoming matches |
| `SHIPPER_CONFIRMED`  | Toast + refetch my requests      |
| `MATCH_CONFIRMED`    | Toast + refetch tất cả           |

---

## Deploy lên Vercel

```bash
# 1. Push lên GitHub
# 2. vercel.com → Import project
# 3. Framework: Vite
# 4. Environment variable:
#    VITE_API_URL = https://your-backend.railway.app

# 5. Sửa src/api/index.js:
#    baseURL: import.meta.env.VITE_API_URL + '/api'

# 6. Sửa src/hooks/useSocket.js:
#    io(import.meta.env.VITE_API_URL, ...)
```

---

## Design tokens

Font: **DM Sans** (body) + **Syne** (headings) + **JetBrains Mono** (code/biển số)

Colors: `brand-600` (#1a52eb), `ink-primary` (#0f1629), `surface-*`

Tất cả component reuse class Tailwind qua `@layer components` trong `index.css`.
