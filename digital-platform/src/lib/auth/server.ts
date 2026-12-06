import { getServerSession } from 'next-auth';
import { authConfig } from '@/lib/auth/config';
import { UserRole } from '@prisma/client';
import prisma from '@/lib/db/prisma';
import { hasPermission, requirePermission, Permission } from '@/lib/auth/roles';
import { redirect } from 'next/navigation';

export async function getCurrentUser() {
  const session = await getServerSession(authConfig);
  if (!session?.user) return null;

  const user = await prisma.user.findUnique({
    where: { id: (session.user as any).id },
    select: {
      id: true,
      email: true,
      displayName: true,
      avatarUrl: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user || !user.isActive) return null;
  return user;
}

export async function getCurrentUserWithRole() {
  const session = await getServerSession(authConfig);
  if (!session?.user) return null;

  return {
    id: (session.user as any).id,
    email: session.user.email,
    displayName: session.user.name,
    avatarUrl: session.user.image,
    role: (session.user as any).role as UserRole,
  };
}

export async function requireAuth() {
  const user = await getCurrentUserWithRole();
  if (!user) redirect('/login');
  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (!['ADMIN', 'MODERATOR', 'CONTENT_EDITOR'].includes(user.role)) {
    redirect('/');
  }
  return user;
}

export async function requireSuperAdmin() {
  const user = await requireAuth();
  if (user.role !== 'ADMIN') {
    redirect('/');
  }
  return user;
}

export async function requirePermissionServer(permission: Permission) {
  const user = await requireAuth();
  requirePermission(user.role, permission);
  return user;
}

export async function hasPermissionServer(permission: Permission): Promise<boolean> {
  const user = await getCurrentUserWithRole();
  if (!user) return false;
  return hasPermission(user.role, permission);
}

export async function getSession() {
  return getServerSession(authConfig);
}