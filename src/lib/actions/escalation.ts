'use server';

import { prisma } from '@/lib/prisma';
import { pusherServer } from '@/lib/pusher';
import { revalidatePath } from 'next/cache';

/**
 * Requirement 2: SLA Logic Utility
 * Deadline = Created + SLA Hours
 * If Now > Deadline and status is not RESOLVED/CLOSED, it is Overdue.
 */
export async function isTicketOverdue(ticketId: string) {
  const [ticket, config] = await Promise.all([
    prisma.ticket.findUnique({ where: { id: ticketId } }),
    prisma.systemConfig.findUnique({ where: { id: 'global' } })
  ]);

  if (!ticket || !config) return false;
  if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') return false;

  const deadline = new Date(ticket.createdAt).getTime() + (config.slaWarningHours * 60 * 60 * 1000);
  return Date.now() > deadline;
}

/**
 * Phase 11: Intelligent Escalation Engine (Least-Loaded Strategy)
 * A = min(activeTicketCount) where isAvailable = true
 */
export async function escalateToHuman(ticketId: string) {
  try {
    const agents = await prisma.user.findMany({
      where: { 
        role: 'AGENT',
        isAvailable: true 
      },
      orderBy: {
        activeTicketCount: 'asc'
      }
    });

    if (agents.length === 0) {
      await pusherServer.trigger('admin-alerts', 'escalation-failed', {
        ticketId,
        message: 'CRITICAL: No available agents for escalation. Ticket is now in global backlog.'
      });
      return { success: false, error: 'No agents available' };
    }

    const selectedAgent = agents[0];

    // Atomic Transaction for load balancing
    const [updatedTicket] = await prisma.$transaction([
      prisma.ticket.update({
        where: { id: ticketId },
        data: {
          assignedToId: selectedAgent.id,
          handledBy: 'AGENT',
          lastEscalatedAt: new Date(),
          status: 'IN_PROGRESS'
        }
      }),
      prisma.user.update({
        where: { id: selectedAgent.id },
        data: {
          activeTicketCount: { increment: 1 }
        }
      })
    ]);

    // High-Priority Pusher Alert to Specific Agent Channel
    try {
      await pusherServer.trigger(`private-agent-${selectedAgent.id}`, 'assignment-alert', {
        id: updatedTicket.id,
        title: updatedTicket.title,
        priority: updatedTicket.priority,
        type: 'HIGH_PRIORITY_ESCALATION'
      });
      
      await pusherServer.trigger('admin-alerts', 'ticket-assigned', {
        id: updatedTicket.id,
        agentName: selectedAgent.name,
      });
    } catch (pusherErr) {
      console.warn("Real-time alert broadcast partial failure:", pusherErr);
    }

    revalidatePath(`/admin/tickets/${ticketId}`);
    revalidatePath('/admin/tickets');
    
    return { success: true, agentName: selectedAgent.name };
  } catch (error) {
    console.error('Escalation Logic Failure:', error);
    return { success: false, error: 'System error during intelligent assignment' };
  }
}
