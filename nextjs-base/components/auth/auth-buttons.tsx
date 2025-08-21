'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/auth-provider';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { LoginModal } from './login-modal';
import { ForgotPasswordModal } from './forgot-password-modal';
import { ChangePasswordModalSimple } from './change-password-modal-simple';
import { User, LogOut, Settings } from 'lucide-react';

export function AuthButtons() {
  const { isAuthenticated, user, logout, isLoading } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  // Hàm xử lý đăng nhập, chỉ lấy và lưu token
  const handleLogin = async (username: string, password: string) => {
    const response = await fetch('https://api.hcmutertic.com/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Tên đăng nhập hoặc mật khẩu không đúng');
    }

    const data = await response.json();
    const { access_token } = data;

    if (access_token) {
      localStorage.setItem('accessToken', access_token);
      window.location.reload(); // Tải lại trang để AuthProvider chạy lại và lấy thông tin user
    } else {
      throw new Error('Không nhận được access token từ API');
    }
  };

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  const switchToForgotPassword = () => {
    setShowLoginModal(false);
    setShowForgotPasswordModal(true);
  };

  const switchToLogin = () => {
    setShowForgotPasswordModal(false);
    setShowLoginModal(true);
  };

  if (isLoading) {
    return <div className="w-8 h-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />;
  }

  if (isAuthenticated && user) {
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.fullName || user.full_name} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                    {(user.fullName || user.full_name)?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                )}
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <div className="flex items-center justify-start gap-2 p-2">
              <div className="flex flex-col space-y-1 leading-none">
                <p className="font-medium">{user.fullName || user.full_name}</p>
                <p className="w-[200px] truncate text-sm text-muted-foreground">{user.email}</p>
                <p className="text-xs text-muted-foreground">{user.role}</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer" asChild>
              <Link href="/profile">
                <User className="mr-2 h-4 w-4" />
                <span>Thông tin cá nhân</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer" onClick={() => setShowChangePasswordModal(true)}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Đổi mật khẩu</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer text-red-600 focus:text-red-600" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Đăng xuất</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ChangePasswordModalSimple isOpen={showChangePasswordModal} onClose={() => setShowChangePasswordModal(false)} />
      </>
    );
  }

  return (
    <>
      <Button 
        variant="ghost" 
        size="sm"
        onClick={() => setShowLoginModal(true)}
        className="text-foreground hover:text-foreground/80"
      >
        Đăng nhập
      </Button>
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSwitchToForgotPassword={switchToForgotPassword}
        onLogin={handleLogin} 
      />
      <ForgotPasswordModal
        isOpen={showForgotPasswordModal}
        onClose={() => setShowForgotPasswordModal(false)}
        onSwitchToLogin={switchToLogin}
      />
    </>
  );
}