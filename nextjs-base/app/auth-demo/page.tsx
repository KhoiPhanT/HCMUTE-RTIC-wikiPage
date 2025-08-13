'use client';

import React from 'react';
import { useAuth } from '@/components/contexts/auth-provider';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { UserProfile } from '@/components/auth/user-profile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { hasRole, isAdmin, isRoot, canManageContent } from '@/lib/auth-utils';

export default function AuthDemoPage() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Demo Hệ thống Authentication</h1>
        <p className="text-gray-600">
          Trang này demo các tính năng của hệ thống đăng nhập JWT
        </p>
      </div>

      {/* Public section */}
      <Card>
        <CardHeader>
          <CardTitle>🌍 Khu vực Public</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            Khu vực này ai cũng có thể xem, không cần đăng nhập.
          </p>
          <div className="space-y-2">
            <p><strong>Trạng thái đăng nhập:</strong> {isAuthenticated ? '✅ Đã đăng nhập' : '❌ Chưa đăng nhập'}</p>
            {user && (
              <>
                <p><strong>Tên người dùng:</strong> {user.fullName}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Quyền:</strong> {user.role}</p>
                <p><strong>Có quyền MEMBER:</strong> {hasRole(user, 'MEMBER') ? '✅ Có' : '❌ Không'}</p>
                <p><strong>Có quyền ADMIN:</strong> {hasRole(user, 'ADMIN') ? '✅ Có' : '❌ Không'}</p>
                <p><strong>Có quyền ROOT:</strong> {hasRole(user, 'ROOT') ? '✅ Có' : '❌ Không'}</p>
                <p><strong>Quản lý nội dung:</strong> {canManageContent(user) ? '✅ Có' : '❌ Không'}</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* User profile section */}
      <ProtectedRoute requiredRoles={['MEMBER']}>
        <Card>
          <CardHeader>
            <CardTitle>👤 Thông tin cá nhân</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">Khu vực này chỉ hiển thị khi đã đăng nhập (MEMBER trở lên).</p>
            <UserProfile />
          </CardContent>
        </Card>
      </ProtectedRoute>

      {/* Admin section */}
      <ProtectedRoute 
        requiredRoles={['ADMIN']}
        fallback={
          <Card>
            <CardHeader>
              <CardTitle>🔒 Khu vực Admin</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-red-600">
                ❌ Bạn cần quyền ADMIN để xem khu vực này
              </p>
            </CardContent>
          </Card>
        }
      >
        <Card>
          <CardHeader>
            <CardTitle>🛠️ Khu vực Admin</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-green-600">
              ✅ Chúc mừng! Bạn có quyền ADMIN và có thể xem khu vực này.
            </p>
            <div className="space-y-2">
              <Button variant="outline" size="sm">
                Quản lý người dùng
              </Button>
              <Button variant="outline" size="sm">
                Quản lý blog
              </Button>
              <Button variant="outline" size="sm">
                Quản lý project
              </Button>
            </div>
          </CardContent>
        </Card>
      </ProtectedRoute>

      {/* Root section */}
      <ProtectedRoute 
        requiredRoles={['ROOT']}
        fallback={
          <Card>
            <CardHeader>
              <CardTitle>🔒 Khu vực Root</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-red-600">
                ❌ Bạn cần quyền ROOT để xem khu vực này
              </p>
            </CardContent>
          </Card>
        }
      >
        <Card>
          <CardHeader>
            <CardTitle>⚡ Khu vực Root</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-purple-600">
              ✅ Chúc mừng! Bạn có quyền ROOT - quyền cao nhất trong hệ thống.
            </p>
            <div className="space-y-2">
              <Button variant="outline" size="sm">
                Cấu hình hệ thống
              </Button>
              <Button variant="outline" size="sm">
                Xóa người dùng
              </Button>
              <Button variant="outline" size="sm">
                Backup dữ liệu
              </Button>
            </div>
          </CardContent>
        </Card>
      </ProtectedRoute>

      {/* Test actions */}
      {isAuthenticated && (
        <Card>
          <CardHeader>
            <CardTitle>🧪 Test Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button 
                onClick={logout}
                variant="destructive"
                size="sm"
              >
                Đăng xuất
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>📖 Hướng dẫn test</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>1.</strong> Nhấp "Đăng nhập" ở góc trên bên phải</p>
            <p><strong>2.</strong> Sử dụng thông tin đăng nhập của bạn từ API</p>
            <p><strong>3.</strong> Quan sát các khu vực khác nhau hiển thị dựa trên quyền</p>
            <p><strong>4.</strong> Test các chức năng đổi mật khẩu, đăng xuất</p>
            <p><strong>5.</strong> Test auto-refresh token khi token hết hạn</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
