'use client';

import React, { useState } from 'react';
import { useAuth } from '../contexts/auth-provider';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Avatar } from '../ui/avatar';
import { getRoleDisplayName, getRoleColor } from '../../lib/auth-utils';
import { Card } from '../ui/card';

export function UserProfile() {
  const { user, isLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    // TODO: Implement update profile API call
    console.log('Saving profile:', formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      fullName: user?.fullName || '',
    });
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Chưa đăng nhập</p>
      </div>
    );
  }

  return (
    <Card className="max-w-md mx-auto p-6">
      <div className="space-y-6">
        {/* Avatar and basic info */}
        <div className="text-center">
          <Avatar className="w-20 h-20 mx-auto">
            {user.avatarUrl ? (
              <img 
                src={user.avatarUrl} 
                alt={user.fullName}
                className="w-20 h-20 rounded-full object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold">
                {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
          </Avatar>
          
          <div className="mt-4">
            {isEditing ? (
              <Input
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className="text-center font-semibold"
                placeholder="Họ và tên"
              />
            ) : (
              <h2 className="text-xl font-semibold">{user.fullName}</h2>
            )}
            
            <p className="text-gray-600 mt-1">{user.email}</p>
            
            <div className="mt-2">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(user.role)}`}>
                {getRoleDisplayName(user.role)}
              </span>
            </div>
          </div>
        </div>

        {/* Account status */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Trạng thái tài khoản:</span>
            <span className={`text-sm font-medium ${user.isActive ? 'text-green-600' : 'text-red-600'}`}>
              {user.isActive ? 'Hoạt động' : 'Bị khóa'}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">ID người dùng:</span>
            <span className="text-sm text-gray-600">#{user.id}</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="space-y-2">
          {isEditing ? (
            <div className="flex gap-2">
              <Button 
                onClick={handleSave}
                className="flex-1"
                size="sm"
              >
                Lưu
              </Button>
              <Button 
                onClick={handleCancel}
                variant="outline"
                className="flex-1"
                size="sm"
              >
                Hủy
              </Button>
            </div>
          ) : (
            <Button 
              onClick={() => setIsEditing(true)}
              variant="outline"
              className="w-full"
              size="sm"
            >
              Chỉnh sửa thông tin
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
