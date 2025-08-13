'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/auth-provider';
import { Button } from '../ui/button';
import { Avatar } from '../ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { LoginModal } from './login-modal';
import { ForgotPasswordModal } from './forgot-password-modal';
// Import ChangePasswordModal khi cần
import { User, LogOut } from 'lucide-react';

export function AuthButtons() {
  const { isAuthenticated, user, logout, isLoading } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  // const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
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
    return (
      <div className="w-8 h-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
    );
  }

  if (isAuthenticated && user) {
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                {user.avatarUrl ? (
                  <img 
                    src={user.avatarUrl} 
                    alt={user.fullName}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                    {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                )}
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <div className="flex items-center justify-start gap-2 p-2">
              <div className="flex flex-col space-y-1 leading-none">
                <p className="font-medium">{user.fullName}</p>
                <p className="w-[200px] truncate text-sm text-muted-foreground">
                  {user.email}
                </p>
                <p className="text-xs text-muted-foreground">
                  {user.role}
                </p>
              </div>
            </div>
            
            <DropdownMenuSeparator />
            
            <Link href="/profile" passHref>
              <DropdownMenuItem className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                <span>Thông tin cá nhân</span>
              </DropdownMenuItem>
            </Link>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem 
              className="cursor-pointer text-red-600 focus:text-red-600"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Đăng xuất</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* ChangePasswordModal sẽ được thêm sau */}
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
      />

      <ForgotPasswordModal
        isOpen={showForgotPasswordModal}
        onClose={() => setShowForgotPasswordModal(false)}
        onSwitchToLogin={switchToLogin}
      />
    </>
  );
}
