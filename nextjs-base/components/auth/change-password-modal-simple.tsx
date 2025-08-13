'use client';

import React, { useState } from 'react';
import { useAuth } from '../contexts/auth-provider';
import { ChangePasswordRequest } from '../../types/auth';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModalSimple({ isOpen, onClose }: ChangePasswordModalProps) {
  const { changePassword } = useAuth();
  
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
    
    if (error) setError('');
    if (success) setSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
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

    setIsLoading(true);
    setError('');

    try {
      await changePassword(formData);
      setSuccess(true);
      setFormData({ current_password: '', new_password: '' });
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Change password error:', error);
      setError(error.message || 'Đổi mật khẩu thất bại. Vui lòng thử lại.');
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-center">Đổi mật khẩu</h2>
        </div>
        
        {success ? (
          <div className="space-y-4">
            <div className="p-4 text-green-600 bg-green-50 border border-green-200 rounded text-center">
              <p className="font-medium">Đổi mật khẩu thành công!</p>
              <p className="mt-1 text-sm">Mật khẩu của bạn đã được cập nhật.</p>
            </div>
            <Button onClick={handleClose} className="w-full">
              Đóng
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-red-600 bg-red-50 border border-red-200 rounded text-sm">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Mật khẩu hiện tại *
              </label>
              <Input
                name="current_password"
                type="password"
                placeholder="Nhập mật khẩu hiện tại"
                value={formData.current_password}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Mật khẩu mới *
              </label>
              <Input
                name="new_password"
                type="password"
                placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                value={formData.new_password}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Xác nhận mật khẩu mới *
              </label>
              <Input
                name="confirmPassword"
                type="password"
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full"
              />
            </div>
            
            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
                className="flex-1"
              >
                Hủy
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
