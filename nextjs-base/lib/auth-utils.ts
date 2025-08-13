import { User } from '../types/auth';

// Role hierarchy: ROOT > ADMIN > MEMBER
const ROLE_HIERARCHY: Record<string, number> = {
  'ROOT': 3,
  'ADMIN': 2,
  'MEMBER': 1,
};

/**
 * Check if user has required role or higher (ROOT can access everything)
 */
export function hasRole(user: User | null, requiredRole: 'ROOT' | 'ADMIN' | 'MEMBER'): boolean {
  if (!user) return false;
  
  const userRoleLevel = ROLE_HIERARCHY[user.role] || 0;
  const requiredRoleLevel = ROLE_HIERARCHY[requiredRole] || 0;
  
  // User role level must be >= required role level
  // ROOT (3) can access ADMIN (2) and MEMBER (1)
  // ADMIN (2) can access MEMBER (1)
  // MEMBER (1) can only access MEMBER (1)
  return userRoleLevel >= requiredRoleLevel;
}

/**
 * Check if user has any of the required roles
 */
export function hasAnyRole(user: User | null, roles: Array<'ROOT' | 'ADMIN' | 'MEMBER'>): boolean {
  if (!user) return false;
  
  return roles.some(role => hasRole(user, role));
}

/**
 * Check if user has specific role exactly
 */
export function hasExactRole(user: User | null, role: 'ROOT' | 'ADMIN' | 'MEMBER'): boolean {
  if (!user) return false;
  return user.role === role;
}

/**
 * Check if user is admin or higher
 */
export function isAdmin(user: User | null): boolean {
  return hasRole(user, 'ADMIN');
}

/**
 * Check if user is root
 */
export function isRoot(user: User | null): boolean {
  return hasExactRole(user, 'ROOT');
}

/**
 * Check if user can manage other users
 */
export function canManageUsers(user: User | null): boolean {
  return isAdmin(user);
}

/**
 * Check if user can manage content (blogs, projects, events)
 */
export function canManageContent(user: User | null): boolean {
  return isAdmin(user);
}

/**
 * Get user role display name
 */
export function getRoleDisplayName(role: 'ROOT' | 'ADMIN' | 'MEMBER'): string {
  const roleNames = {
    'ROOT': 'Quản trị viên cấp cao',
    'ADMIN': 'Quản trị viên',
    'MEMBER': 'Thành viên',
  };
  
  return roleNames[role] || 'Không xác định';
}

/**
 * Get user role color for UI display
 */
export function getRoleColor(role: 'ROOT' | 'ADMIN' | 'MEMBER'): string {
  const roleColors = {
    'ROOT': 'text-red-600 bg-red-50 border-red-200',
    'ADMIN': 'text-blue-600 bg-blue-50 border-blue-200',
    'MEMBER': 'text-green-600 bg-green-50 border-green-200',
  };
  
  return roleColors[role] || 'text-gray-600 bg-gray-50 border-gray-200';
}
