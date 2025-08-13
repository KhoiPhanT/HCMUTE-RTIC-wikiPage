import { 
  LoginRequest, 
  LoginResponse, 
  RefreshRequest, 
  RefreshResponse, 
  User, 
  ResetPasswordRequest,
  ApiError 
} from '../types/auth';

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
    
    return handleApiResponse<User>(response);
  },

  // Change password - removed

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
      body: JSON.stringify(data),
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
