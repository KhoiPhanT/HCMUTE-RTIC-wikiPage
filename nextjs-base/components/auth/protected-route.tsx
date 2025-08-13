'use client';

import React, { ReactNode, useEffect } from 'react';
import { useAuth } from '../contexts/auth-provider';
import { User } from '../../types/auth';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: Array<'ROOT' | 'ADMIN' | 'MEMBER'>;
  fallback?: ReactNode;
  redirectToLogin?: boolean;
}

export function ProtectedRoute({ 
  children, 
  requiredRoles = ['MEMBER'], 
  fallback,
  redirectToLogin = false 
}: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuth();

  // Debug logging
  console.log('ProtectedRoute Debug:', {
    isAuthenticated,
    isLoading,
    user,
    requiredRoles,
    userRole: user?.role
  });

  // Check if user has required role (with hierarchy: ROOT > ADMIN > MEMBER)
  const hasRequiredRole = (user: User | null, roles: string[]): boolean => {
    if (!user) {
      console.log('hasRequiredRole: No user');
      return false;
    }
    
    // Role hierarchy levels
    const roleHierarchy: Record<string, number> = {
      'ROOT': 3,
      'ADMIN': 2,
      'MEMBER': 1,
    };
    
    const userRoleLevel = roleHierarchy[user.role] || 0;
    
    // Check if user's role level is >= any of the required role levels
    const hasRole = roles.some(requiredRole => {
      const requiredRoleLevel = roleHierarchy[requiredRole] || 0;
      return userRoleLevel >= requiredRoleLevel;
    });
    
    console.log('hasRequiredRole (with hierarchy):', {
      userRole: user.role,
      userRoleLevel,
      requiredRoles: roles,
      hasRole
    });
    
    return hasRole;
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Vui lòng đăng nhập
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Bạn cần đăng nhập để truy cập trang này
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-500">
            Nhấp vào nút "Đăng nhập" ở góc trên bên phải để tiếp tục
          </div>
        </div>
      </div>
    );
  }

  // Authenticated but doesn't have required role
  if (!hasRequiredRole(user, requiredRoles)) {
    if (fallback) {
      return <>{fallback}</>;
    }
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Không có quyền truy cập
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Bạn không có quyền truy cập trang này
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-500">
            Quyền yêu cầu: {requiredRoles.join(', ')}
            <br />
            Quyền hiện tại: {user?.role}
          </div>
        </div>
      </div>
    );
  }

  // User has permission, render children
  return <>{children}</>;
}

// Higher-order component for easy usage
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  requiredRoles?: Array<'ROOT' | 'ADMIN' | 'MEMBER'>
) {
  return function AuthenticatedComponent(props: P) {
    return (
      <ProtectedRoute requiredRoles={requiredRoles}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
}
