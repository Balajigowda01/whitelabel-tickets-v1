'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getSessionUser } from '@/lib/auth';

export async function getEmployees() {
  const user = await getSessionUser();
  if (user?.role !== 'ADMIN') return { employees: [], error: 'Unauthorized' };

  try {
    const employees = await prisma.user.findMany({
      where: { role: { in: ['AGENT', 'ADMIN'] } },
      include: {
        _count: {
          select: { assignedTickets: { where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return { employees, error: null };
  } catch (error) {
    return { employees: [], error: 'Failed to fetch employees' };
  }
}

export async function addEmployee(formData: FormData) {
  const user = await getSessionUser();
  if (user?.role !== 'ADMIN') return { success: false, error: 'Unauthorized' };

  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const role = formData.get('role') as 'AGENT' | 'ADMIN';

  try {
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 12);

    const newEmployee = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      }
    });

    // --- Onboarding Auto-Pull Logic ---
    if (newEmployee.role === 'AGENT') {
      try {
        const nextTicket = await prisma.ticket.findFirst({
          where: { assignedToId: null, status: 'OPEN' },
          orderBy: { createdAt: 'asc' }
        });
        if (nextTicket) {
          await prisma.ticket.update({
            where: { id: nextTicket.id },
            data: { 
              assignedToId: newEmployee.id,
              handledBy: 'AGENT'
            }
          });
          
          // Initialize active count
          await prisma.user.update({
            where: { id: newEmployee.id },
            data: { activeTicketCount: 1 }
          });

          const { pusherServer } = await import('@/lib/pusher');
          await pusherServer.trigger('admin-alerts', 'ticket-assigned', {
            id: nextTicket.id,
            agentName: newEmployee.name,
          });
        }
      } catch (e) {
        console.warn("Auto-pull on onboard failed", e);
      }
    }
    // ----------------------------------

    revalidatePath('/admin/settings/employees');
    return { success: true, employee: newEmployee };
  } catch (error: any) {
    if (error.code === 'P2002') return { success: false, error: 'Email already exists' };
    return { success: false, error: 'Failed to add employee' };
  }
}

export async function toggleAvailability(userId: string, isAvailable: boolean) {
  const user = await getSessionUser();
  if (user?.role !== 'ADMIN') return { success: false, error: 'Unauthorized' };

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { isAvailable }
    });
    revalidatePath('/admin/settings/employees');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to update availability' };
  }
}

export async function deleteEmployee(userId: string) {
  const user = await getSessionUser();
  if (user?.role !== 'ADMIN') return { success: false, error: 'Unauthorized' };
  if (user.id === userId) return { success: false, error: 'Cannot delete own account' };

  try {
    // Unassign tickets from this agent first
    await prisma.ticket.updateMany({
      where: { assignedToId: userId },
      data: { assignedToId: null, handledBy: 'AI' }
    });

    await prisma.user.delete({ where: { id: userId } });
    revalidatePath('/admin/settings/employees');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to terminate agent registration' };
  }
}

export async function updateEmployee(userId: string, data: any) {
  const user = await getSessionUser();
  if (user?.role !== 'ADMIN') return { success: false, error: 'Unauthorized' };

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        email: data.email,
        role: data.role,
        isAvailable: data.isAvailable
      }
    });
    revalidatePath('/admin/settings/employees');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to update operative record' };
  }
}
