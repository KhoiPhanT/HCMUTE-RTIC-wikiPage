export interface User {
  id: number;
  full_name: string;  // API trả về full_name
  email: string;
  role: 'ROOT' | 'ADMIN' | 'MEMBER';
  is_active: boolean;  // API trả về is_active
  avatar_url?: string; // API trả về avatar_url
  
  // Computed properties để backwards compatibility
  fullName?: string;
  isActive?: boolean;
  avatarUrl?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface UpdateProfileRequest {
  full_name: string;
}

export interface UpdateUserRequest {
  full_name?: string;
  role?: 'ROOT' | 'ADMIN' | 'MEMBER';
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  changePassword: (data: ChangePasswordRequest) => Promise<void>;
  resetPassword: (data: ResetPasswordRequest) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  updateProfile: (data: UpdateProfileRequest) => Promise<User>;
  updateAvatar: (file: File) => Promise<User>;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
}
