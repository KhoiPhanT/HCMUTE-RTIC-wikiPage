'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToForgotPassword: () => void;
  onLogin: (username: string, password: string) => Promise<void>;
}

export function LoginModal({ isOpen, onClose, onSwitchToForgotPassword, onLogin }: LoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoggingIn(true);
    try {
      await onLogin(username, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-800 text-white p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Đăng nhập</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium text-gray-300">Tên đăng nhập</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-2 bg-gray-700 border border-gray-600 rounded focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <div className="mb-6">
             <label className="block mb-2 text-sm font-medium text-gray-300">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 bg-gray-700 border border-gray-600 rounded focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
          <Button type="submit" disabled={isLoggingIn} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors">
            {isLoggingIn ? 'Đang xử lý...' : 'Đăng nhập'}
          </Button>
          <div className="flex justify-between items-center mt-6 text-sm">
             <button type="button" onClick={onClose} className="text-gray-400 hover:underline">Hủy</button>
             <button type="button" onClick={onSwitchToForgotPassword} className="text-blue-400 hover:underline">Quên mật khẩu?</button>
          </div>
        </form>
      </div>
    </div>
  );
}