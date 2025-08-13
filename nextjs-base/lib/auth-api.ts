import { 
  LoginRequest, 
  LoginResponse, 
  RefreshRequest, 
  RefreshResponse, 
  User, 
  ChangePasswordRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  ApiError 
} from '../types/auth';

// Helper function to map API response to User interface
function mapApiUserToUser(apiUser: any): User {
  return {
    ...apiUser,
    // Map snake_case to camelCase for backwards compatibility
    fullName: apiUser.full_name,
    isActive: apiUser.is_active,
    avatarUrl: apiUser.avatar_url,
  };
}

const API_BASE_URL = 'https://api.hcmutertic.com';

class AuthApiError extends Error {
  statusCode: number;
  
  constructor(error: ApiError) {
    super(error.message);
    this.statusCode = error.statusCode;
    this.name = 'AuthApiError';
  }
}

// Helper function to handle API responses
async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: ApiError;
    
    try {
      errorData = await response.json();
    } catch {
      // Nếu không parse được JSON, tạo error mặc định
      errorData = {
        statusCode: response.status,
        message: response.statusText || 'Đã xảy ra lỗi',
        error: 'API_ERROR',
        timestamp: new Date().toISOString()
      };
    }
    
    throw new AuthApiError(errorData);
  }
  
  // For endpoints that return void/string messages
  if (response.status === 201 || response.status === 200) {
    const text = await response.text();
    if (!text) return {} as T;
    
    try {
      return JSON.parse(text);
    } catch {
      return text as unknown as T;
    }
  }
  
  return response.json();
}

// Get authorization header
function getAuthHeader(token: string): Record<string, string> {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
}

export const authApi = {
  // Login với timeout và retry
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 seconds timeout
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return handleApiResponse<LoginResponse>(response);
      
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Kết nối bị timeout. Vui lòng thử lại.');
      }
      
      // Network error
      if (error.message?.includes('fetch') || error.name === 'TypeError') {
        throw new Error('Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối internet.');
      }
      
      throw error;
    }
  },

  // Refresh token
  async refreshToken(refreshRequest: RefreshRequest): Promise<RefreshResponse> {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(refreshRequest),
    });
    
    return handleApiResponse<RefreshResponse>(response);
  },

  // Logout
  async logout(accessToken: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
      method: 'POST',
      headers: getAuthHeader(accessToken),
    });
    
    return handleApiResponse<string>(response);
  },

  // Get current user
  async getCurrentUser(accessToken: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
      method: 'GET',
      headers: getAuthHeader(accessToken),
    });
    
    const apiUser = await handleApiResponse<any>(response);
    console.log('Raw API user response:', apiUser);
    
    const mappedUser = mapApiUserToUser(apiUser);
    console.log('Mapped user:', mappedUser);
    
    return mappedUser;
  },

  // Change password
  async changePassword(data: ChangePasswordRequest, accessToken: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/change-password`, {
      method: 'POST',
      headers: getAuthHeader(accessToken),
      body: JSON.stringify(data),
    });
    
    return handleApiResponse<string>(response);
  },

  // Forgot password
  async forgotPassword(email: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/forgot-password?email=${encodeURIComponent(email)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    await handleApiResponse<void>(response);
  },

  // Reset password
  async resetPassword(data: ResetPasswordRequest): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        token: data.token,
        newPassword: data.newPassword
      }),
    });
    
    return handleApiResponse<string>(response);
  },

  // Verify email
  async verifyEmail(token: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/verify/${token}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    await handleApiResponse<void>(response);
  },

  // Update profile
  async updateProfile(data: UpdateProfileRequest, accessToken: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
      method: 'PATCH',
      headers: getAuthHeader(accessToken),
      body: JSON.stringify(data),
    });
    
    const apiUser = await handleApiResponse<any>(response);
    console.log('Updated profile response:', apiUser);
    
    return mapApiUserToUser(apiUser);
  },

  // Update avatar
  async updateAvatar(file: File, accessToken: string): Promise<User> {
    const formData = new FormData();
    formData.append('avatar', file);

    const response = await fetch(`${API_BASE_URL}/api/v1/users/me/avatar`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
      body: formData,
    });
    
    const apiUser = await handleApiResponse<any>(response);
    console.log('Updated avatar response:', apiUser);
    
    return mapApiUserToUser(apiUser);
  },

  // Update user by admin (multipart)
  async updateUserMultipart(
    userId: number,
    data: { full_name?: string; role?: string },
    avatar?: File,
    accessToken?: string
  ): Promise<User> {
    const formData = new FormData();
    
    // Add query parameters to URL
    const url = new URL(`${API_BASE_URL}/api/v1/users/${userId}/multipart`);
    if (data.full_name) url.searchParams.append('full_name', data.full_name);
    if (data.role) url.searchParams.append('role', data.role);
    
    // Add avatar file if provided
    if (avatar) {
      formData.append('avatar', avatar);
    }

    const response = await fetch(url.toString(), {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        // Don't set Content-Type for FormData
      },
      body: formData,
    });
    
    const apiUser = await handleApiResponse<any>(response);
    console.log('Updated user multipart response:', apiUser);
    
    return mapApiUserToUser(apiUser);
  },
};

// Token storage utilities
export const tokenStorage = {
  getAccessToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  },

  setAccessToken: (token: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('access_token', token);
  },

  getRefreshToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('refresh_token');
  },

  setRefreshToken: (token: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('refresh_token', token);
  },

  removeTokens: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  setTokens: (accessToken: string, refreshToken: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
  },
};
