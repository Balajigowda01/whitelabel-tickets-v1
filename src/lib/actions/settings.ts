'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getOrganization() {
  try {
    let org = await prisma.organization.findUnique({
      where: { id: 'config' },
    });

    if (!org) {
      org = await prisma.organization.create({
        data: {
          id: 'config',
          name: 'Support Nexus',
          primaryColor: '#6366f1',
          accentColor: '#4f46e5',
        },
      });
    }

    return org;
  } catch (error) {
    console.error('Failed to fetch organization settings:', error);
    return null;
  }
}

export async function updateOrganization(formData: FormData) {
  const name = formData.get('name') as string;
  const logoUrl = formData.get('logoUrl') as string;
  const primaryColor = formData.get('primaryColor') as string;
  const accentColor = formData.get('accentColor') as string;

  try {
    await prisma.organization.update({
      where: { id: 'config' },
      data: {
        name,
        logoUrl: logoUrl || null,
        primaryColor,
        accentColor,
      },
    });

    revalidatePath('/', 'layout'); // Revalidate everything to update branding
    return { success: true };
  } catch (error) {
    console.error('Failed to update organization settings:', error);
    return { success: false, error: 'Failed to save settings' };
  }
}
