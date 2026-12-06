'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { UserRole } from '@prisma/client';

interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
  role: UserRole;
}

export function useAuth() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const user = session?.user as User | undefined;
  const isLoading = status === 'loading';
  const isAuthenticated = status === 'authenticated';
  const isAdmin = user?.role === 'ADMIN';
  const isModerator = user?.role === 'MODERATOR';
  const isContentEditor = user?.role === 'CONTENT_EDITOR';
  const canAccessAdmin = ['ADMIN', 'MODERATOR', 'CONTENT_EDITOR'].includes(user?.role || '');

  const login = (callbackUrl?: string) => {
    signIn('credentials', { callbackUrl: callbackUrl || '/' });
  };

  const logout = (callbackUrl?: string) => {
    signOut({ callbackUrl: callbackUrl || '/' });
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    // This would check against the PERMISSIONS object from lib/auth/roles
    // For now, return true for admins
    return user.role === 'ADMIN';
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    isModerator,
    isContentEditor,
    canAccessAdmin,
    login,
    logout,
    hasPermission,
    session,
  };
}

export function useRequireAuth() {
  const { user, isLoading, isAuthenticated, login } = useAuth();

  if (!isLoading && !isAuthenticated) {
    login();
  }

  return { user, isLoading, isAuthenticated };
}

export function useRequireAdmin() {
  const { user, isLoading, isAuthenticated, canAccessAdmin, login } = useAuth();

  if (!isLoading && (!isAuthenticated || !canAccessAdmin)) {
    login();
  }

  return { user, isLoading, isAuthenticated, canAccessAdmin };
}