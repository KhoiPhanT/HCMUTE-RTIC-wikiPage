'use client';

import React, { useState } from 'react';
import { useAuth } from '../contexts/auth-provider';
import { ChangePasswordRequest } from '../../types/auth';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const { changePassword } = useAuth();
  
  console.log('ChangePasswordModal render:', { isOpen });
  const [formData, setFormData] = useState<ChangePasswordRequest>({
    current_password: '',
    new_password: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'confirmPassword') {
      setConfirmPassword(value);
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
    
    // Clear error when user starts typing
    if (error) setError('');
    if (success) setSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.current_password) {
      setError('Vui lòng nhập mật khẩu hiện tại');
      return;
    }

    if (!formData.new_password) {
      setError('Vui lòng nhập mật khẩu mới');
      return;
    }

    if (!confirmPassword) {
      setError('Vui lòng xác nhận mật khẩu mới');
      return;
    }

    if (formData.new_password !== confirmPassword) {
      setError('Mật khẩu mới và xác nhận mật khẩu không khớp');
      return;
    }

    if (formData.new_password.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    if (formData.current_password === formData.new_password) {
      setError('Mật khẩu mới phải khác mật khẩu cũ');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await changePassword(formData);
      setSuccess(true);
      // Clear form
      setFormData({ current_password: '', new_password: '' });
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Change password error:', error);
      
      let errorMessage = 'Đổi mật khẩu thất bại. Vui lòng thử lại.';
      
      if (error.statusCode) {
        switch (error.statusCode) {
          case 400:
            errorMessage = 'Mật khẩu hiện tại không chính xác';
            break;
          case 401:
            errorMessage = 'Bạn cần đăng nhập lại để thực hiện thao tác này';
            break;
          case 403:
            errorMessage = 'Không có quyền thực hiện thao tác này';
            break;
          default:
            errorMessage = error.message || errorMessage;
        }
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
    setSuccess(false);
    setFormData({ current_password: '', new_password: '' });
    setConfirmPassword('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Đổi mật khẩu
          </DialogTitle>
        </DialogHeader>
        
        {success ? (
          <div className="space-y-4 mt-4">
            <div className="p-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    Đổi mật khẩu thành công!
                  </h3>
                  <div className="mt-1 text-sm text-green-700">
                    Mật khẩu của bạn đã được cập nhật thành công.
                  </div>
                </div>
              </div>
            </div>
            
            <Button
              onClick={handleClose}
              className="w-full"
            >
              Đóng
            </Button>
          </div>
        ) : (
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
                      Đổi mật khẩu thất bại
                    </h3>
                    <div className="mt-1 text-sm text-red-700">
                      {error}
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <label htmlFor="current_password" className="text-sm font-medium text-gray-700">
                Mật khẩu hiện tại *
              </label>
              <Input
                id="current_password"
                name="current_password"
                type="password"
                placeholder="Nhập mật khẩu hiện tại"
                value={formData.current_password}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full"
                autoComplete="current-password"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="new_password" className="text-sm font-medium text-gray-700">
                Mật khẩu mới *
              </label>
              <Input
                id="new_password"
                name="new_password"
                type="password"
                placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                value={formData.new_password}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full"
                autoComplete="new-password"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                Xác nhận mật khẩu mới *
              </label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full"
                autoComplete="new-password"
              />
            </div>
            
            <div className="text-xs text-gray-500 mt-2">
              <ul className="list-disc list-inside space-y-1">
                <li>Mật khẩu phải có ít nhất 6 ký tự</li>
                <li>Mật khẩu mới phải khác mật khẩu cũ</li>
                <li>Nhập đúng mật khẩu hiện tại để xác thực</li>
              </ul>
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
                  Đang cập nhật...
                </div>
              ) : (
                'Đổi mật khẩu'
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
