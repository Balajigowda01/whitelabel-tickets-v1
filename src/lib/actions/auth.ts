'use server';

import { prisma } from '@/lib/prisma';
import { createSession, deleteSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

// ==================== ADMIN / AGENT AUTH ====================

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, error: 'Email and password are required' };
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  const bcrypt = await import('bcryptjs');
  const isPasswordValid = user ? await bcrypt.compare(password, user.password) : false;

  if (!user || !isPasswordValid) {
    return { success: false, error: 'Invalid credentials' };
  }

  if (user.role === 'CLIENT') {
    return { success: false, error: 'Access denied: Client portal is at /login' };
  }

  await createSession(user.id);
  redirect('/admin/tickets');
}

export async function logoutAction() {
  await deleteSession();
  redirect('/admin/login');
}

// ==================== CLIENT AUTH ====================

export async function clientRegisterAction(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!name || !email || !password) {
    return { success: false, error: 'All fields are required.' };
  }

  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters.' };
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'CLIENT',
      },
    });

    await createSession(user.id);
    redirect('/dashboard');
  } catch (error: any) {
    if (error?.digest?.startsWith('NEXT_REDIRECT')) throw error;
    return { success: false, error: 'Registration failed. Please try again.' };
  }
}

export async function clientLoginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, error: 'Email and password are required.' };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || user.role !== 'CLIENT') {
    return { success: false, error: 'Invalid credentials.' };
  }

  const bcrypt = await import('bcryptjs');
  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    return { success: false, error: 'Invalid credentials.' };
  }

  await createSession(user.id);
  redirect('/dashboard');
}

export async function clientLogoutAction() {
  await deleteSession();
  redirect('/login');
}

/**
 * Gets the current client session (allows CLIENT role).
 */
export async function getClientSession() {
  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('nexus_admin_session')?.value;

  if (!sessionId) return null;

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });

  if (!session || session.expiresAt < new Date()) return null;

  return session.user;
}
