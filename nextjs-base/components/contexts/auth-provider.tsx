'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { 
  AuthState, 
  AuthContextType, 
  User, 
  LoginRequest, 
  ChangePasswordRequest,
  ResetPasswordRequest,
  UpdateProfileRequest
} from '../../types/auth';
import { authApi, tokenStorage } from '../../lib/auth-api';

// Auth Actions
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; accessToken: string; refreshToken: string } }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'REFRESH_SUCCESS'; payload: { accessToken: string; refreshToken: string } }
  | { type: 'SET_USER'; payload: User }
  | { type: 'SET_LOADING'; payload: boolean };

// Initial state
const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  accessToken: null,
  refreshToken: null,
  isLoading: true,
};

// Auth reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
      };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
        isLoading: false,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        accessToken: null,
        refreshToken: null,
        isLoading: false,
      };
    case 'LOGOUT':
      return {
        ...initialState,
        isLoading: false,
      };
    case 'REFRESH_SUCCESS':
      return {
        ...state,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
      };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    default:
      return state;
  }
}

// Create context
const AuthContext = createContext<AuthContextType | null>(null);

// Auth Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is authenticated on app start
  useEffect(() => {
    const initializeAuth = async () => {
      const accessToken = tokenStorage.getAccessToken();
      const refreshToken = tokenStorage.getRefreshToken();

      if (accessToken && refreshToken) {
        try {
          // Try to get user info with current token
          const user = await authApi.getCurrentUser(accessToken);
          console.log('AuthProvider: User data from API:', user);
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: { user, accessToken, refreshToken },
          });
        } catch (error) {
          // If token is invalid, try to refresh
          try {
            const response = await authApi.refreshToken({ refresh_token: refreshToken });
            tokenStorage.setTokens(response.access_token, response.refresh_token);
            
            const user = await authApi.getCurrentUser(response.access_token);
            console.log('AuthProvider: User data from refresh:', user);
            dispatch({
              type: 'LOGIN_SUCCESS',
              payload: {
                user,
                accessToken: response.access_token,
                refreshToken: response.refresh_token,
              },
            });
          } catch (refreshError) {
            // Refresh failed, logout
            tokenStorage.removeTokens();
            dispatch({ type: 'LOGOUT' });
          }
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (credentials: LoginRequest): Promise<void> => {
    dispatch({ type: 'LOGIN_START' });
    
    try {
      const response = await authApi.login(credentials);
      tokenStorage.setTokens(response.access_token, response.refresh_token);
      
      const user = await authApi.getCurrentUser(response.access_token);
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user,
          accessToken: response.access_token,
          refreshToken: response.refresh_token,
        },
      });
    } catch (error) {
      dispatch({ type: 'LOGIN_FAILURE' });
      throw error;
    }
  };

  // Logout function
  const logout = async (): Promise<void> => {
    try {
      if (state.accessToken) {
        await authApi.logout(state.accessToken);
      }
    } catch (error) {
      // Even if logout API fails, we still clear local storage
      console.error('Logout API error:', error);
    } finally {
      tokenStorage.removeTokens();
      dispatch({ type: 'LOGOUT' });
    }
  };

  // Refresh authentication
  const refreshAuth = async (): Promise<void> => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await authApi.refreshToken({ refresh_token: refreshToken });
      tokenStorage.setTokens(response.access_token, response.refresh_token);
      
      dispatch({
        type: 'REFRESH_SUCCESS',
        payload: {
          accessToken: response.access_token,
          refreshToken: response.refresh_token,
        },
      });
    } catch (error) {
      // Refresh failed, logout
      tokenStorage.removeTokens();
      dispatch({ type: 'LOGOUT' });
      throw error;
    }
  };

  // Change password
  const changePassword = async (data: ChangePasswordRequest): Promise<void> => {
    if (!state.accessToken) {
      throw new Error('Not authenticated');
    }
    
    await authApi.changePassword(data, state.accessToken);
  };

  // Reset password
  const resetPassword = async (data: ResetPasswordRequest): Promise<void> => {
    await authApi.resetPassword(data);
  };

  // Forgot password
  const forgotPassword = async (email: string): Promise<void> => {
    await authApi.forgotPassword(email);
  };

  // Verify email
  const verifyEmail = async (token: string): Promise<void> => {
    await authApi.verifyEmail(token);
  };

  // Update profile
  const updateProfile = async (data: UpdateProfileRequest): Promise<User> => {
    if (!state.accessToken) {
      throw new Error('Not authenticated');
    }
    
    const updatedUser = await authApi.updateProfile(data, state.accessToken);
    
    // Update user in state
    dispatch({
      type: 'SET_USER',
      payload: updatedUser,
    });
    
    return updatedUser;
  };

  // Update avatar
  const updateAvatar = async (file: File): Promise<User> => {
    if (!state.accessToken) {
      throw new Error('Not authenticated');
    }
    
    const updatedUser = await authApi.updateAvatar(file, state.accessToken);
    
    // Update user in state
    dispatch({
      type: 'SET_USER',
      payload: updatedUser,
    });
    
    return updatedUser;
  };

  const contextValue: AuthContextType = {
    ...state,
    login,
    logout,
    refreshAuth,
    changePassword,
    resetPassword,
    forgotPassword,
    verifyEmail,
    updateProfile,
    updateAvatar,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
