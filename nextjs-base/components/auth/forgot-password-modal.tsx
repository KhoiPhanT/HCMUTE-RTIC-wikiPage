'use client';

import React, { useState } from 'react';
import { useAuth } from '../contexts/auth-provider';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin?: () => void;
}

export function ForgotPasswordModal({ isOpen, onClose, onSwitchToLogin }: ForgotPasswordModalProps) {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    // Clear error when user starts typing
    if (error) setError('');
    if (success) setSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setError('Vui lòng nhập địa chỉ email');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await forgotPassword(email);
      setSuccess(true);
    } catch (error: any) {
      setError(error.message || 'Gửi email thất bại. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    setEmail('');
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Quên mật khẩu
          </DialogTitle>
        </DialogHeader>
        
        {success ? (
          <div className="space-y-4 mt-4">
            <div className="p-4 text-sm text-green-600 bg-green-50 border border-green-200 rounded-md text-center">
              <p className="font-medium">Email đã được gửi!</p>
              <p className="mt-1">
                Chúng tôi đã gửi hướng dẫn khôi phục mật khẩu đến địa chỉ email của bạn.
                Vui lòng kiểm tra hộp thư và làm theo hướng dẫn.
              </p>
            </div>
            
            <div className="space-y-2">
              <Button
                onClick={handleClose}
                className="w-full"
              >
                Đóng
              </Button>
              
              {onSwitchToLogin && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={onSwitchToLogin}
                    className="text-sm text-blue-600 hover:text-blue-800 underline"
                  >
                    Quay lại đăng nhập
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="text-sm text-gray-600 text-center mb-4">
              Nhập địa chỉ email của bạn và chúng tôi sẽ gửi hướng dẫn khôi phục mật khẩu.
            </div>
            
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700">
                Địa chỉ Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Nhập địa chỉ email"
                value={email}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full"
              />
            </div>
            
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Đang gửi...' : 'Gửi email khôi phục'}
            </Button>
            
            {onSwitchToLogin && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-sm text-blue-600 hover:text-blue-800 underline"
                  disabled={isLoading}
                >
                  Quay lại đăng nhập
                </button>
              </div>
            )}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
