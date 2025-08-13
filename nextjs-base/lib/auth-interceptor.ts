import { authApi, tokenStorage } from './auth-api';

// Auto refresh token interceptor
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  
  failedQueue = [];
};

/**
 * Create fetch wrapper with automatic token refresh
 */
export function createAuthenticatedFetch() {
  return async (url: string, options: RequestInit = {}): Promise<Response> => {
    const accessToken = tokenStorage.getAccessToken();
    
    // Add authorization header if token exists
    if (accessToken) {
      options.headers = {
        ...options.headers,
        'Authorization': `Bearer ${accessToken}`,
      };
    }
    
    // Make the initial request
    let response = await fetch(url, options);
    
    // If token is expired (401), try to refresh
    if (response.status === 401 && accessToken) {
      if (isRefreshing) {
        // If already refreshing, wait for it to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          // Retry request with new token
          options.headers = {
            ...options.headers,
            'Authorization': `Bearer ${token}`,
          };
          return fetch(url, options);
        });
      }
      
      isRefreshing = true;
      
      try {
        const refreshToken = tokenStorage.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }
        
        const refreshResponse = await authApi.refreshToken({ 
          refresh_token: refreshToken 
        });
        
        // Save new tokens
        tokenStorage.setTokens(
          refreshResponse.access_token, 
          refreshResponse.refresh_token
        );
        
        // Process queued requests
        processQueue(null, refreshResponse.access_token);
        
        // Retry original request with new token
        options.headers = {
          ...options.headers,
          'Authorization': `Bearer ${refreshResponse.access_token}`,
        };
        
        response = await fetch(url, options);
        
      } catch (error) {
        // Refresh failed, clear tokens and redirect to login
        processQueue(error, null);
        tokenStorage.removeTokens();
        
        // You might want to redirect to login page here
        if (typeof window !== 'undefined') {
          // Dispatch a custom event that components can listen to
          window.dispatchEvent(new CustomEvent('auth:logout'));
        }
        
        throw error;
      } finally {
        isRefreshing = false;
      }
    }
    
    return response;
  };
}

// Global authenticated fetch instance
export const authenticatedFetch = createAuthenticatedFetch();

/**
 * Enhanced auth API with automatic token refresh
 */
export const enhancedAuthApi = {
  ...authApi,
  
  // Override methods to use authenticated fetch
  async getCurrentUser(): Promise<any> {
    const response = await authenticatedFetch('https://api.hcmutertic.com/api/v1/users/me');
    if (!response.ok) {
      throw new Error('Failed to fetch user data');
    }
    return response.json();
  },
  
  async changePassword(data: any): Promise<string> {
    const response = await authenticatedFetch('https://api.hcmutertic.com/api/v1/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Failed to change password');
    }
    
    const text = await response.text();
    return text || 'Password changed successfully';
  },
  
  async logout(): Promise<string> {
    const response = await authenticatedFetch('https://api.hcmutertic.com/api/v1/auth/logout', {
      method: 'POST',
    });
    
    if (!response.ok) {
      throw new Error('Failed to logout');
    }
    
    const text = await response.text();
    return text || 'Logged out successfully';
  },
};

// Listen for logout events and clean up
if (typeof window !== 'undefined') {
  window.addEventListener('auth:logout', () => {
    // Additional cleanup logic can go here
    console.log('User logged out due to token expiration');
  });
}
