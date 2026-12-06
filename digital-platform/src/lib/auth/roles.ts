import { UserRole } from '@prisma/client';

export const PERMISSIONS = {
  // Drama
  'drama:create': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'drama:edit': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'drama:delete': ['ADMIN'] as UserRole[],
  'drama:publish': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'drama:feature': ['ADMIN'] as UserRole[],
  'drama:import': ['ADMIN'] as UserRole[],
  'drama:process-video': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  
  // Apps
  'apps:create': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'apps:edit': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'apps:delete': ['ADMIN'] as UserRole[],
  'apps:verify': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'apps:import': ['ADMIN'] as UserRole[],
  
  // Software
  'software:create': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'software:edit': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'software:delete': ['ADMIN'] as UserRole[],
  
  // Tools
  'tools:create': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'tools:edit': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'tools:delete': ['ADMIN'] as UserRole[],
  'tools:manage-api': ['ADMIN'] as UserRole[],
  
  // AI
  'ai:create': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'ai:edit': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'ai:delete': ['ADMIN'] as UserRole[],
  'ai:verify-pricing': ['ADMIN'] as UserRole[],
  
  // GitHub
  'github:create': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'github:edit': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'github:delete': ['ADMIN'] as UserRole[],
  'github:sync': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  
  // Games
  'games:create': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'games:edit': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'games:delete': ['ADMIN'] as UserRole[],
  
  // Websites
  'websites:create': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'websites:edit': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'websites:delete': ['ADMIN'] as UserRole[],
  'websites:verify': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'websites:moderate-submissions': ['ADMIN', 'MODERATOR'] as UserRole[],
  
  // Cross-cutting
  'search:manage': ['ADMIN'] as UserRole[],
  'library:moderate': ['ADMIN', 'MODERATOR'] as UserRole[],
  'community:moderate': ['ADMIN', 'MODERATOR'] as UserRole[],
  'community:manage-badges': ['ADMIN'] as UserRole[],
  'notifications:send': ['ADMIN'] as UserRole[],
  'engagement:manage': ['ADMIN'] as UserRole[],
  'vouchlinks:manage': ['ADMIN'] as UserRole[],
  
  // System
  'users:manage': ['ADMIN'] as UserRole[],
  'users:impersonate': ['ADMIN'] as UserRole[],
  'settings:manage': ['ADMIN'] as UserRole[],
  'analytics:view': ['ADMIN', 'CONTENT_EDITOR'] as UserRole[],
  'logs:view': ['ADMIN'] as UserRole[],
  'backup:manage': ['ADMIN'] as UserRole[],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(userRole: UserRole, permission: Permission): boolean {
  const allowedRoles = PERMISSIONS[permission];
  return allowedRoles.includes(userRole);
}

export function requirePermission(userRole: UserRole, permission: Permission): void {
  if (!hasPermission(userRole, permission)) {
    throw new Error(`Requires permission: ${permission}`);
  }
}

export function getUserPermissions(userRole: UserRole): Permission[] {
  return Object.entries(PERMISSIONS)
    .filter(([, roles]) => roles.includes(userRole))
    .map(([permission]) => permission as Permission);
}

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  USER: 0,
  CONTENT_EDITOR: 1,
  MODERATOR: 2,
  ADMIN: 3,
};

export function canManageRole(currentUserRole: UserRole, targetRole: UserRole): boolean {
  return ROLE_HIERARCHY[currentUserRole] > ROLE_HIERARCHY[targetRole];
}

export function canAccessAdmin(userRole: UserRole): boolean {
  return ['ADMIN', 'MODERATOR', 'CONTENT_EDITOR'].includes(userRole);
}

export function isAdmin(userRole: UserRole): boolean {
  return userRole === 'ADMIN';
}

export function isModeratorOrAbove(userRole: UserRole): boolean {
  return ['ADMIN', 'MODERATOR'].includes(userRole);
}

export function isContentEditorOrAbove(userRole: UserRole): boolean {
  return ['ADMIN', 'MODERATOR', 'CONTENT_EDITOR'].includes(userRole);
}