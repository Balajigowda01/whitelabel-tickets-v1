'use server';

import { prisma } from "@/lib/prisma";
import { revalidatePath } from 'next/cache';

import { getSessionUser } from '@/lib/auth';

export async function addComment(formData: FormData) {
  const ticketId = formData.get('ticketId') as string;
  const content = formData.get('content') as string;
  const isInternal = formData.get('isInternal') === 'true';

  if (!content || content.trim() === '') {
    return { success: false, error: 'Comment content cannot be empty' };
  }

  try {
    // 1. Check if an Agent/Admin is logged in
    let author: any = await getSessionUser();

    // 2. If no Agent is found, they must be the Client (frictionless login)
    if (!author) {
      const ticket = await prisma.ticket.findUnique({ where: { id: ticketId }, include: { client: true } });
      if (ticket) author = ticket.client;
    }

    if (!author) throw new Error('No valid identity context found.');

    const ticket = await prisma.ticket.findUnique({ 
      where: { id: ticketId }, 
      include: { assignedTo: true }
    });
    
    // Auto-reopen logic for resolved tickets when clients reply
    const shouldReopen = ticket?.status === 'RESOLVED' && author.role === 'CLIENT';

    await prisma.$transaction([
      prisma.comment.create({
        data: {
          content,
          isInternal,
          ticketId,
          authorId: author.id,
        },
      }),
      prisma.ticket.update({
        where: { id: ticketId },
        data: { 
          updatedAt: new Date(),
          ...(shouldReopen && { 
             status: 'OPEN',
             resolvedAt: null
          }) 
        },
      }),
    ]);

    // Re-Assignment Logic: If a client reopens a ticket managed by Nexus AI, assign a human!
    if (shouldReopen && ticket?.assignedTo?.email === 'ai@nexus.com') {
      const { escalateToHuman } = await import('./escalation');
      const result = await escalateToHuman(ticketId);
      
      if (result.success) {
        // Automatically inject a system message notifying the user
        await prisma.comment.create({
          data: {
             content: `System Warning: The ticket has been reopened. A human operative (${result.agentName}) has been assigned to personally review and resolve your issue.`,
             isInternal: false,
             ticketId: ticketId,
             authorId: ticket.assignedTo.id // Keep author as the AI doing the handover
          }
        });
      }
    }

    // Broadcast for Real-Time AI Refresh (Non-blocking)
    try {
      const { pusherServer } = await import('@/lib/pusher');
      await pusherServer.trigger(`ticket-${ticketId}`, 'new-comment', {
        isInternal,
        authorId: author.id
      });
    } catch (pusherErr) {
      console.warn("Pusher broadcast failed, but comment was saved:", pusherErr);
    }

    revalidatePath(`/admin/tickets/${ticketId}`);
    revalidatePath(`/admin/analytics`);
    revalidatePath(`/dashboard/tickets/${ticketId}`);
    revalidatePath(`/dashboard`);
    return { success: true };
  } catch (error) {
    console.error('Failed to create comment:', error);
    return { success: false, error: 'Failed to post comment' };
  }
}
