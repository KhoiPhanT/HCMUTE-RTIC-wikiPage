'use client';

import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/auth-provider';
import { Button } from '../ui/button';
import { Avatar } from '../ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Camera, Upload, X, Check } from 'lucide-react';

interface AvatarUploadProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AvatarUpload({ isOpen, onClose }: AvatarUploadProps) {
  const { user, updateAvatar } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File quá lớn. Vui lòng chọn ảnh nhỏ hơn 5MB.');
        return;
      }

      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      alert('Vui lòng chọn file ảnh hợp lệ.');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      await updateAvatar(selectedFile);
      
      console.log('Avatar uploaded successfully');
      onClose();
      
      // Clean up
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(null);
      setPreviewUrl(null);
      
    } catch (error) {
      console.error('Upload failed:', error);
      
      let errorMessage = 'Upload thất bại. Vui lòng thử lại.';
      
      if (error && typeof error === 'object' && 'statusCode' in error) {
        switch ((error as any).statusCode) {
          case 400:
            errorMessage = 'File không hợp lệ hoặc quá lớn. Vui lòng chọn ảnh khác.';
            break;
          case 401:
            errorMessage = 'Bạn cần đăng nhập lại để thực hiện thao tác này.';
            break;
          case 413:
            errorMessage = 'File quá lớn. Vui lòng chọn ảnh nhỏ hơn 5MB.';
            break;
          default:
            errorMessage = (error as any).message || errorMessage;
        }
      }
      
      alert(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    onClose();
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold">
            Cập nhật ảnh đại diện
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Current Avatar */}
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Ảnh đại diện hiện tại
            </p>
            <Avatar className="w-20 h-20 mx-auto">
              {user?.avatarUrl ? (
                <img 
                  src={user.avatarUrl} 
                  alt={user.fullName}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                  {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
            </Avatar>
          </div>

          {/* Upload Area */}
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Chọn ảnh mới
            </p>
            
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive 
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
              }`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              {previewUrl ? (
                <div className="space-y-4">
                  <Avatar className="w-24 h-24 mx-auto">
                    <img 
                      src={previewUrl} 
                      alt="Preview"
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  </Avatar>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    ✓ Ảnh đã được chọn
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      if (previewUrl) URL.revokeObjectURL(previewUrl);
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Chọn ảnh khác
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Camera className="w-12 h-12 mx-auto text-gray-400" />
                  <div>
                    <p className="text-gray-600 dark:text-gray-400">
                      Kéo thả ảnh vào đây hoặc
                    </p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={openFileDialog}
                      className="mt-2"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Chọn file
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF tối đa 5MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="flex-1"
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang upload...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Cập nhật
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isUploading}
              className="flex-1"
            >
              <X className="w-4 h-4 mr-2" />
              Hủy
            </Button>
          </div>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          className="hidden"
        />
      </DialogContent>
    </Dialog>
  );
}
