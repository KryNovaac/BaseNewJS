/* eslint-disable @typescript-eslint/no-explicit-any */
// app/actions/settings.ts
'use server';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

// --- 1. UPDATE PROFILE (Nama) ---
export async function updateProfile(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Unauthorized' };

  const name = formData.get('name') as string;

  if (!name || name.length < 3) {
    return { error: 'Name must be at least 3 characters long.' };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name },
    });

    revalidatePath('/'); // Refresh data di seluruh aplikasi
    return { success: 'Profile updated successfully!' };
  } catch (error) {
    return { error: 'Failed to update profile.' };
  }
}

// --- 2. UPDATE PASSWORD ---
export async function updatePassword(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Unauthorized' };

  const currentPassword = formData.get('currentPassword') as string;
  const newPassword = formData.get('newPassword') as string;
  const confirmPassword = formData.get('confirmPassword') as string;

  // Validasi Input Dasar
  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: 'All fields are required.' };
  }

  if (newPassword !== confirmPassword) {
    return { error: 'New passwords do not match.' };
  }

  if (newPassword.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  try {
    // Ambil data user dari DB (termasuk password hash saat ini)
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user || !user.password) {
      return { error: 'User not found or logged in via Provider.' };
    }

    // Verifikasi Password Lama
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return { error: 'Incorrect current password.' };
    }

    // Hash Password Baru
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update ke DB
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hashedPassword },
    });

    return { success: 'Password updated successfully!' };
  } catch (error) {
    return { error: 'Something went wrong.' };
  }
}