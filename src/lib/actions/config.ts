'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getSystemConfig() {
  let config = await prisma.systemConfig.findUnique({
    where: { id: 'global' }
  });

  if (!config) {
    config = await prisma.systemConfig.create({
      data: {
        id: 'global',
        aiConfidenceThreshold: 0.8,
        autoCloseDays: 3,
        slaWarningHours: 24,
        webhookUrl: 'https://webhook.site/placeholder'
      }
    });
  }

  return config;
}

export async function updateSystemConfig(formData: FormData) {
  const aiConfidenceThreshold = parseFloat(formData.get('aiConfidenceThreshold') as string);
  const autoCloseDays = parseInt(formData.get('autoCloseDays') as string);
  const slaWarningHours = parseInt(formData.get('slaWarningHours') as string);
  const webhookUrl = formData.get('webhookUrl') as string;

  try {
    await prisma.systemConfig.update({
      where: { id: 'global' },
      data: {
        aiConfidenceThreshold,
        autoCloseDays,
        slaWarningHours,
        webhookUrl
      }
    });

    revalidatePath('/admin/settings');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to update global policy' };
  }
}
