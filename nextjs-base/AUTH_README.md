# Hệ thống Authentication JWT

## Tổng quan

Hệ thống authentication hoàn chỉnh với JWT được tích hợp vào ứng dụng Next.js, sử dụng API từ `https://api.hcmutertic.com`.

## Tính năng

### 🔐 Core Authentication
- ✅ Đăng nhập với username/email và password
- ✅ Tự động refresh token khi hết hạn
- ✅ Đăng xuất an toàn
- ✅ Quên mật khẩu qua email
- ✅ Đổi mật khẩu trong ứng dụng
- ✅ Persistent authentication (nhớ đăng nhập)

### 👥 Role-based Access Control
- ✅ 3 levels quyền: ROOT > ADMIN > MEMBER
- ✅ Component `ProtectedRoute` để bảo vệ nội dung
- ✅ Higher-order component `withAuth`
- ✅ Utility functions kiểm tra quyền

### 🎨 UI Components
- ✅ Modal đăng nhập đẹp mắt
- ✅ Modal quên mật khẩu
- ✅ Dropdown menu người dùng
- ✅ Trang thông tin cá nhân chi tiết
- ✅ Component upload avatar
- ✅ Loading states và error handling

### 🔧 Developer Experience
- ✅ TypeScript support hoàn chỉnh
- ✅ Context API để quản lý state
- ✅ Custom hooks tiện lợi
- ✅ Automatic token refresh
- ✅ Error boundary và fallback UI

## Cấu trúc Files

```
nextjs-base/
├── types/
│   └── auth.ts                    # TypeScript interfaces
├── lib/
│   ├── auth-api.ts               # API calls
│   ├── auth-utils.ts             # Utility functions
│   └── auth-interceptor.ts       # Auto refresh interceptor
├── components/
│   ├── contexts/
│   │   └── auth-provider.tsx     # Auth Context Provider
│   └── auth/
│       ├── auth-buttons.tsx      # Nút đăng nhập/user menu
│       ├── login-modal.tsx       # Modal đăng nhập
│       ├── forgot-password-modal.tsx
│       ├── change-password-modal.tsx
│       ├── protected-route.tsx   # Component bảo vệ route
│       └── user-profile.tsx      # Profile component
└── app/
    ├── layout.tsx               # Layout với AuthProvider
    └── auth-demo/
        └── page.tsx            # Trang demo
```

## Cách sử dụng

### 1. Cài đặt cơ bản

Hệ thống đã được tích hợp sẵn vào layout chính. Chỉ cần import và sử dụng:

```tsx
'use client';
import { useAuth } from '@/components/contexts/auth-provider';

function MyComponent() {
  const { isAuthenticated, user, login, logout } = useAuth();
  
  if (isAuthenticated) {
    return <div>Xin chào {user?.fullName}</div>;
  }
  
  return <div>Vui lòng đăng nhập</div>;
}
```

### 2. Bảo vệ Routes/Components

```tsx
import { ProtectedRoute } from '@/components/auth/protected-route';

function AdminPanel() {
  return (
    <ProtectedRoute requiredRoles={['ADMIN']}>
      <div>Nội dung chỉ admin mới xem được</div>
    </ProtectedRoute>
  );
}
```

### 3. Higher-order Component

```tsx
import { withAuth } from '@/components/auth/protected-route';

const AdminComponent = withAuth(
  function AdminPanel() {
    return <div>Admin content</div>;
  },
  ['ADMIN']
);
```

### 4. Kiểm tra quyền

```tsx
import { useAuth } from '@/components/contexts/auth-provider';
import { isAdmin, canManageContent } from '@/lib/auth-utils';

function MyComponent() {
  const { user } = useAuth();
  
  return (
    <div>
      {isAdmin(user) && <button>Admin Button</button>}
      {canManageContent(user) && <button>Manage Content</button>}
    </div>
  );
}
```

### 5. Authenticated API Calls

```tsx
import { authenticatedFetch } from '@/lib/auth-interceptor';

async function fetchProtectedData() {
  const response = await authenticatedFetch('/api/protected-endpoint');
  return response.json();
}
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Đăng nhập
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Đăng xuất
- `POST /api/v1/auth/forgot-password` - Quên mật khẩu
- `POST /api/v1/auth/reset-password` - Reset mật khẩu
- `POST /api/v1/auth/change-password` - Đổi mật khẩu

### User Management
- `GET /api/v1/users/me` - Thông tin user hiện tại
- `PATCH /api/v1/users/me` - Cập nhật profile

## Roles và Permissions

### Role Hierarchy: ROOT > ADMIN > MEMBER

### ROOT (Level 3)
- **Quyền cao nhất** - có thể truy cập TẤT CẢ tính năng
- ✅ Có thể vào trang yêu cầu quyền MEMBER
- ✅ Có thể vào trang yêu cầu quyền ADMIN  
- ✅ Có thể vào trang yêu cầu quyền ROOT
- Có thể xóa users
- Quản lý toàn hệ thống

### ADMIN (Level 2)  
- **Quyền quản trị** - có thể truy cập tính năng MEMBER + ADMIN
- ✅ Có thể vào trang yêu cầu quyền MEMBER
- ✅ Có thể vào trang yêu cầu quyền ADMIN
- ❌ KHÔNG thể vào trang yêu cầu quyền ROOT
- Quản lý users (trừ xóa)
- Quản lý blogs, projects, events

### MEMBER (Level 1)
- **Quyền cơ bản** - chỉ có thể truy cập tính năng MEMBER
- ✅ Có thể vào trang yêu cầu quyền MEMBER
- ❌ KHÔNG thể vào trang yêu cầu quyền ADMIN
- ❌ KHÔNG thể vào trang yêu cầu quyền ROOT
- Xem nội dung
- Cập nhật profile cá nhân

## Security Features

### Token Management
- Access Token: 2 giờ
- Refresh Token: 7 ngày
- Automatic refresh khi cần
- Secure storage trong localStorage

### Error Handling
- Network errors
- Token expiration
- Invalid credentials
- Permission denied

### UI/UX
- Loading states
- Error messages thân thiện
- Responsive design
- Accessible components

## Demo

- Truy cập `/auth-demo` để xem demo đầy đủ các tính năng
- Truy cập `/profile` để xem trang thông tin cá nhân (cần đăng nhập)

## Environment Variables

```bash
# Không cần thiết - API URL được hardcode
# Có thể config thêm nếu cần:
NEXT_PUBLIC_API_URL=https://api.hcmutertic.com
```

## Troubleshooting

### Token không tự động refresh
- Kiểm tra refresh token trong localStorage
- Xem console để debug API calls

### 401 Unauthorized
- Token có thể đã hết hạn
- Thử đăng xuất và đăng nhập lại

### CORS Issues
- API server cần cho phép CORS từ domain frontend

### TypeScript Errors
- Kiểm tra import paths
- Đảm bảo types được export đúng

## Mở rộng

### Thêm Provider mới (Google, Facebook)
1. Cập nhật types trong `auth.ts`
2. Thêm API calls trong `auth-api.ts`  
3. Tạo components UI mới

### Custom Permissions
1. Mở rộng `auth-utils.ts`
2. Thêm logic kiểm tra mới
3. Update `ProtectedRoute` component

### API Integration
1. Sử dụng `authenticatedFetch` cho protected endpoints
2. Handle errors appropriately
3. Update UI based on permissions

## Support

Nếu gặp vấn đề, kiểm tra:
1. Console errors
2. Network tab trong DevTools
3. localStorage tokens
4. API documentation

Happy coding! 🚀
