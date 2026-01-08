'use server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { Role } from '@prisma/client';

// Helper untuk cek admin
async function checkAdmin() {
  const session = await auth();
  if (!session || session.user.role !== 'ADMIN') {
    throw new Error('Unauthorized');
  }
  return session;
}

export async function getAllUsers() {
  await checkAdmin();
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      // Pilih field yang aman untuk dikirim ke client
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
      },
    });
    return { success: true, data: users };
  } catch (error) {
    return { success: false, error: 'Failed to fetch users' };
  }
}

export async function updateUserRole(userId: string, newRole: Role) {
  const session = await checkAdmin();
  
  if (session.user.id === userId) {
    return { success: false, error: 'Cannot change your own role.' };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
    });
    revalidatePath('/[locale]/(protected)/(admin)/users'); // Refresh halaman
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to update role' };
  }
}

export async function deleteUser(userId: string) {
  const session = await checkAdmin();

  if (session.user.id === userId) {
    return { success: false, error: 'Cannot delete your own account.' };
  }

  try {
    await prisma.user.delete({
      where: { id: userId },
    });
    revalidatePath('/[locale]/(protected)/(admin)/users');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to delete user' };
  }
}