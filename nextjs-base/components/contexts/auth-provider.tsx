'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

// Định nghĩa kiểu dữ liệu cho User
interface User {
  id: number;
  email: string;
  fullName?: string;
  full_name?: string;
  role: string;
  avatarUrl?: string;
  // Thêm các trường khác nếu có
}

// Định nghĩa kiểu dữ liệu cho Context
interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  logout: () => void;
  isLoading: boolean;
}

// Hàm lấy token từ localStorage
function getAccessToken() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('accessToken');
  }
  return null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = getAccessToken();
      if (token) {
        try {
          // Bước 1: Dùng token gọi API /me để lấy thông tin user
          const userProfileResponse = await fetch('https://api.hcmutertic.com/api/v1/users/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (!userProfileResponse.ok) {
            throw new Error('Phiên đăng nhập hết hạn hoặc token không hợp lệ.');
          }

          const userData: User = await userProfileResponse.json();
          
          // Bước 2: Cập nhật state và lưu user vào localStorage
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
          setIsAuthenticated(true);

        } catch (error) {
          console.error("Lỗi xác thực:", error);
          // Nếu có lỗi (token hết hạn), dọn dẹp localStorage
          localStorage.removeItem('accessToken');
          localStorage.removeItem('user');
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);
  
  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = { isAuthenticated, user, logout, isLoading };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook để sử dụng context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};