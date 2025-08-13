'use client';

import React, { useState } from 'react';
import { useAuth } from '../contexts/auth-provider';
import { LoginRequest } from '../../types/auth';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToForgotPassword?: () => void;
}

export function LoginModal({ isOpen, onClose, onSwitchToForgotPassword }: LoginModalProps) {
  const { login } = useAuth();
  const [formData, setFormData] = useState<LoginRequest>({
    username: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation chi tiết
    if (!formData.username.trim()) {
      setError('Vui lòng nhập tên đăng nhập hoặc email');
      return;
    }
    
    if (!formData.password) {
      setError('Vui lòng nhập mật khẩu');
      return;
    }
    
    if (formData.password.length < 3) {
      setError('Mật khẩu phải có ít nhất 3 ký tự');
      return;
    }
    
    // Trim username
    const trimmedUsername = formData.username.trim();
    
    // Basic email validation nếu có dấu @
    if (trimmedUsername.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedUsername)) {
        setError('Email không đúng định dạng');
        return;
      }
    }

    setIsLoading(true);
    setError('');

    try {
      await login({
        username: trimmedUsername,
        password: formData.password
      });
      onClose();
      // Reset form
      setFormData({ username: '', password: '' });
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Xử lý các loại lỗi khác nhau
      let errorMessage = 'Đăng nhập thất bại. Vui lòng thử lại.';
      
      if (error.statusCode) {
        switch (error.statusCode) {
          case 401:
            errorMessage = 'Tên đăng nhập hoặc mật khẩu không chính xác.';
            break;
          case 403:
            errorMessage = 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.';
            break;
          case 404:
            errorMessage = 'Không tìm thấy tài khoản với thông tin này.';
            break;
          case 429:
            errorMessage = 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau 15 phút.';
            break;
          case 500:
            errorMessage = 'Lỗi máy chủ. Vui lòng thử lại sau ít phút.';
            break;
          case 503:
            errorMessage = 'Hệ thống đang bảo trì. Vui lòng thử lại sau.';
            break;
          default:
            errorMessage = `Lỗi ${error.statusCode}: ${error.message || 'Đăng nhập thất bại'}`;
        }
      } else if (error.name === 'TypeError' || error.message?.includes('fetch')) {
        errorMessage = 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối internet và thử lại.';
      } else if (error.message?.includes('timeout')) {
        errorMessage = 'Kết nối bị timeout. Vui lòng thử lại.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    setFormData({ username: '', password: '' });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Đăng nhập
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {error && (
            <div className="p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Đăng nhập thất bại
                  </h3>
                  <div className="mt-1 text-sm text-red-700">
                    {error}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <label htmlFor="username" className="text-sm font-medium text-gray-700">
              Tên đăng nhập hoặc Email
            </label>
            <Input
              id="username"
              name="username"
              type="text"
              placeholder="Nhập tên đăng nhập hoặc email"
              value={formData.username}
              onChange={handleInputChange}
              disabled={isLoading}
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-gray-700">
              Mật khẩu
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Nhập mật khẩu"
              value={formData.password}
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
            {isLoading ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Đang đăng nhập...
              </div>
            ) : (
              'Đăng nhập'
            )}
          </Button>
          
          {onSwitchToForgotPassword && (
            <div className="text-center">
              
             
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
