'use client';

import React, { useState } from 'react';
import { useAuth } from '@/components/contexts/auth-provider';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { AvatarUpload } from '@/components/auth/avatar-upload';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getRoleDisplayName, getRoleColor } from '@/lib/auth-utils';
import { 
  User, 
  Mail, 
  Shield, 
  Calendar, 
  Edit3, 
  Save, 
  X, 
  Camera,
  Settings,
  Key,
  Activity
} from 'lucide-react';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showAvatarUpload, setShowAvatarUpload] = useState(false);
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
    setIsLoading(true);
    try {
      // TODO: Implement update profile API call
      console.log('Saving profile:', formData);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      fullName: user?.fullName || '',
    });
    setIsEditing(false);
  };

  const handleAvatarUpload = () => {
    setShowAvatarUpload(true);
  };

  return (
    <ProtectedRoute requiredRoles={['MEMBER']}>
      <div className="container mx-auto py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Thông tin cá nhân
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Quản lý thông tin và cài đặt tài khoản của bạn
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column - Avatar & Basic Info */}
          <div className="md:col-span-1">
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  {/* Avatar */}
                  <div className="relative inline-block">
                    <Avatar className="w-32 h-32 mx-auto">
                      {user?.avatarUrl ? (
                        <img 
                          src={user.avatarUrl} 
                          alt={user.fullName}
                          className="w-32 h-32 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
                          {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                      )}
                    </Avatar>
                    
                    <button
                      onClick={handleAvatarUpload}
                      className="absolute bottom-2 right-2 bg-white dark:bg-gray-800 rounded-full p-2 shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Camera className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>

                  {/* Basic Info */}
                  <div className="mt-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                      {user?.fullName}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      {user?.email}
                    </p>
                    
                    <div className="mt-4">
                      <Badge 
                        variant="secondary" 
                        className={`${getRoleColor(user?.role || 'MEMBER')} border`}
                      >
                        {getRoleDisplayName(user?.role || 'MEMBER')}
                      </Badge>
                    </div>

                    <div className="mt-4 flex items-center justify-center text-sm">
                      <Activity className="w-4 h-4 mr-2 text-green-500" />
                      <span className={`font-medium ${user?.isActive ? 'text-green-600' : 'text-red-600'}`}>
                        {user?.isActive ? 'Tài khoản hoạt động' : 'Tài khoản bị khóa'}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">Thao tác nhanh</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  {isEditing ? 'Hủy chỉnh sửa' : 'Chỉnh sửa thông tin'}
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  size="sm"
                  onClick={() => alert('Tính năng sẽ được thêm sau')}
                >
                  <Key className="w-4 h-4 mr-2" />
                  Đổi mật khẩu
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  size="sm"
                  onClick={() => alert('Tính năng sẽ được thêm sau')}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Cài đặt bảo mật
                </Button>
                
                <Separator />
                
                <Button 
                  variant="destructive" 
                  className="w-full justify-start" 
                  size="sm"
                  onClick={logout}
                >
                  <X className="w-4 h-4 mr-2" />
                  Đăng xuất
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Detailed Information */}
          <div className="md:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Thông tin cá nhân
                </CardTitle>
                {!isEditing && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit3 className="w-4 h-4 mr-1" />
                    Chỉnh sửa
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Họ và tên
                    </label>
                    {isEditing ? (
                      <Input
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className="mt-1"
                        placeholder="Nhập họ và tên"
                      />
                    ) : (
                      <p className="mt-1 text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                        {user?.fullName || 'Chưa cập nhật'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Email
                    </label>
                    <p className="mt-1 text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                      {user?.email}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Email không thể thay đổi
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      ID người dùng
                    </label>
                    <p className="mt-1 text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                      #{user?.id}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Vai trò
                    </label>
                    <div className="mt-1">
                      <Badge 
                        variant="secondary" 
                        className={`${getRoleColor(user?.role || 'MEMBER')} border`}
                      >
                        {getRoleDisplayName(user?.role || 'MEMBER')}
                      </Badge>
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-3 pt-4 border-t">
                    <Button 
                      onClick={handleSave}
                      disabled={isLoading}
                      className="flex-1"
                    >
                      {isLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Đang lưu...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Lưu thay đổi
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="flex-1"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Hủy
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Account Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Thông tin tài khoản
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        Trạng thái tài khoản
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Tình trạng hoạt động của tài khoản
                      </p>
                    </div>
                    <Badge 
                      variant={user?.isActive ? "default" : "destructive"}
                      className="ml-4"
                    >
                      {user?.isActive ? 'Hoạt động' : 'Bị khóa'}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        Quyền truy cập
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Mức độ quyền hạn trong hệ thống
                      </p>
                    </div>
                    <Badge 
                      variant="secondary" 
                      className={`${getRoleColor(user?.role || 'MEMBER')} border ml-4`}
                    >
                      {getRoleDisplayName(user?.role || 'MEMBER')}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        Ngày tạo
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Thời gian tài khoản được tạo
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        Không xác định
                      </p>
                      <p className="text-xs text-gray-500">
                        API chưa cung cấp
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Security Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Key className="w-5 h-5 mr-2" />
                  Bảo mật
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        Mật khẩu
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Cập nhật lần cuối: Không xác định
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => alert('Tính năng đổi mật khẩu sẽ được thêm sau')}
                    >
                      Đổi mật khẩu
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        Xác thực 2 lớp
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Tăng cường bảo mật cho tài khoản
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => alert('Tính năng sẽ được thêm sau')}
                    >
                      Thiết lập
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Avatar Upload Modal */}
        <AvatarUpload
          isOpen={showAvatarUpload}
          onClose={() => setShowAvatarUpload(false)}
        />
      </div>
    </ProtectedRoute>
  );
}
