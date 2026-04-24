'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { fireTicketResolvedWebhook } from '@/lib/services/webhooks';
import { pusherServer } from '@/lib/pusher';
import { escalateToHuman } from './escalation';

export async function createTicket(formData: FormData) {
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const useSession = formData.get('useSession') === 'true';
  const clientEmail = formData.get('clientEmail') as string;
  const clientName = formData.get('clientName') as string;
  const clientId = formData.get('clientId') as string;

  try {
    let finalClientId = clientId;

    // Session-based auth: get client from login session
    if (!finalClientId && useSession) {
      const { getClientSession } = await import('./auth');
      const sessionUser = await getClientSession();
      if (sessionUser) {
        finalClientId = sessionUser.id;
      } else {
        return { success: false, error: 'You must be logged in to submit a ticket.' };
      }
    }

    // Legacy email-based flow (backward compat)
    if (!finalClientId) {
      if (clientEmail) {
        const user = await prisma.user.upsert({
          where: { email: clientEmail },
          update: { name: clientName || undefined },
          create: {
            email: clientEmail,
            name: clientName || "Anonymous Client",
            password: "frictionless_login",
            role: 'CLIENT',
          }
        });
        finalClientId = user.id;
      } else {
        return { success: false, error: 'No client identity found.' };
      }
    }

    // Define the newly created ticket reference
    const ticket = await prisma.ticket.create({
      data: {
        title,
        description,
        clientId: finalClientId,
        status: 'OPEN',
        priority: 'MEDIUM',
      },
      include: {
        client: true
      }
    });

    // ==========================================
    // Phase 1: LEVEL-0 AI TRIAGE
    // ==========================================
    try {
      let object: { response: string, requiresHuman: boolean, reason: string };

      if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
        // Fallback Mock System if API Key is unconfigured
        console.warn("GOOGLE_GENERATIVE_AI_API_KEY missing. Using simulated fallback response.");
        object = {
          response: `Hello${clientName ? ' ' + clientName : ''}! Thank you for reaching out to Nexus Support.\n\nBased on your request, here are a few potential troubleshooting steps:\n1. Verify your network or system connections are active.\n2. Try fully restarting the application cache or logging out entirely.\n3. Make sure all local environment constraints are met.\n\nBecause I am currently operating in diagnostics mode, I am assigning an operative to review this ticket to guarantee your issue is fully resolved.`,
          requiresHuman: true,
          reason: "Mock fallback triggered due to missing API key."
        };
      } else {
        const { generateObject } = await import('ai');
        const { google } = await import('@ai-sdk/google');
        const { z } = await import('zod');

        const result = await generateObject({
          model: google('gemini-2.5-flash'),
          schema: z.object({
            response: z.string(),
            requiresHuman: z.boolean(),
            reason: z.string()
          }),
          prompt: `You are Nexus AI, a highly intelligent first-responder support agent.
          Evaluate this ticket. Provide a politely tailored greeting and generate potential solutions to the problem, returning this inside the 'response' field.
          FORMATTING RULES:
          - You MUST use complete sentences and standard paragraph breaks.
          - If providing troubleshooting steps, you MUST use a numbered list.
          - You MUST insert double line breaks (\\n\\n) before starting a list, and double line breaks between paragraphs.
          - Put each troubleshooting step on its own separate line.
          
          ROUTING LOGIC:
          If the user explicitly asks for a human, person, or agent, OR if the issue is highly complex (e.g. billing disputes, account wipes, network outages, custom code), set requiresHuman: true.
          If it's a very simple, general FAQ-like question that your provided response fully resolves without a doubt, set requiresHuman: false.
          
          Ticket Title: ${title}
          Ticket Description: ${description}`
        });
        object = result.object;
      }

      const aiAgent = await prisma.user.findFirst({ where: { email: 'ai@nexus.com' } });
      
      if (aiAgent && object.response) {
        // 1. Always post the AI's first-responder response
        await prisma.comment.create({
          data: { content: object.response, isInternal: false, ticketId: ticket.id, authorId: aiAgent.id }
        });

        // 2. Triage mapping
        if (!object.requiresHuman) {
          // AI is extremely confident it resolved the issue
           await prisma.ticket.update({
             where: { id: ticket.id },
             data: { status: 'RESOLVED', resolvedAt: new Date(), assignedToId: aiAgent.id, handledBy: 'AI' }
           });
           try {
             await pusherServer.trigger('admin-alerts', 'ticket-resolved', { id: ticket.id });
           } catch(e) {}
         } else {
           // Complex or strictly human requested - route accordingly!
           await escalateToHuman(ticket.id);
         }
       } else {
         // AI creation bypassed (no agent found)
         await escalateToHuman(ticket.id);
       }
     } catch (aiError) {
       console.error("AI Triage Block Failed:", aiError);
       const aiAgent = await prisma.user.findFirst({ where: { email: 'ai@nexus.com' } });
       if (aiAgent) {
          await prisma.comment.create({
             data: { content: `[SYSTEM DIAGNOSIS: SDK FAILURE]\n\nThe contextual engine attempted to boot but suffered a fatal rejection from the external SDK: ${String(aiError)}\n\nRouting to human operative instantly.`, isInternal: false, ticketId: ticket.id, authorId: aiAgent.id }
          });
       }
       // Failsafe: Route to Human entirely
       await escalateToHuman(ticket.id);
     }

    // Fire Pusher Event (Non-blocking)
    try {
      await pusherServer.trigger('admin-alerts', 'new-ticket', {
        id: ticket.id,
        title: ticket.title,
        clientName: ticket.client.name || ticket.client.email,
      });
    } catch (err) {
      console.warn("Pusher Alert Failed (new-ticket):", err);
    }

    revalidatePath('/admin/tickets');
    return { success: true, ticket };
  } catch (error) {
    console.error('Failed to create ticket:', error);
    return { success: false, error: 'Failed to create ticket' };
  }
}

export async function getTickets(currentUser?: { id: string, role: string }) {
  try {
    const queryFilter = currentUser?.role === 'AGENT' ? {
      assignedToId: currentUser.id
    } : {};
    const tickets = await prisma.ticket.findMany({
      where: queryFilter,
      include: {
        client: {
          select: {
            name: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            name: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { tickets, error: null };
  } catch (error) {
    console.error('Failed to fetch tickets:', error);
    return { tickets: [], error: 'Failed to fetch tickets' };
  }
}

export async function getTicketById(id: string) {
  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        client: {
          select: {
            name: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            name: true,
          },
        },
        comments: {
          include: {
            author: {
              select: {
                name: true,
                role: true,
              },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!ticket) {
      return { ticket: null, error: 'Ticket not found' };
    }

    return { ticket, error: null };
  } catch (error) {
    console.error('Failed to fetch ticket:', error);
    return { ticket: null, error: 'Failed to fetch ticket' };
  }
}

export async function resolveTicket(id: string) {
  try {
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        status: 'RESOLVED',
        resolvedAt: new Date(),
        updatedAt: new Date(),
      },
      include: {
        client: true,
        assignedTo: true
      }
    });

    // Requirement: Decrement activeTicketCount if handled by human
    if (updatedTicket.assignedToId && updatedTicket.handledBy !== 'AI') {
      try {
        await prisma.user.update({
          where: { id: updatedTicket.assignedToId },
          data: { activeTicketCount: { decrement: 1 } }
        });
      } catch (e) {
        console.warn("Failed to decrement agent load on resolution", e);
      }
    }

    // Fire webhook asynchronously (don't block the response)
    fireTicketResolvedWebhook(updatedTicket);

    // Fire Pusher Event (Non-blocking)
    try {
      await pusherServer.trigger('admin-alerts', 'ticket-resolved', {
        id: updatedTicket.id,
        agentName: updatedTicket.assignedTo?.name || updatedTicket.assignedTo?.email || "Agent",
      });
    } catch (err) {
      console.warn("Pusher Alert Failed (ticket-resolved):", err);
    }

    // ----------------------------------------------------
    // Auto-Assignment Pull: Fetch next unassigned ticket for this agent
    try {
      const nextTicket = await prisma.ticket.findFirst({
        where: { assignedToId: null, status: 'OPEN' },
        orderBy: { createdAt: 'asc' } // Oldest first
      });
      if (nextTicket && updatedTicket.assignedToId) {
        await prisma.ticket.update({
          where: { id: nextTicket.id },
          data: { 
            assignedToId: updatedTicket.assignedToId,
            handledBy: updatedTicket.handledBy === 'ADMIN' ? 'ADMIN' : 'AGENT'
          }
        });
        
        // Update agent's active load for the new assignment
        await prisma.user.update({
          where: { id: updatedTicket.assignedToId },
          data: { activeTicketCount: { increment: 1 } }
        });

        // Fire assignment alert
        try {
          await pusherServer.trigger('admin-alerts', 'ticket-assigned', {
            id: nextTicket.id,
            agentName: updatedTicket.assignedTo?.name || "Agent",
          });
        } catch(e) {}
      }
    } catch(e) {
      console.warn("Pull Assignment Failed", e);
    }
    // ----------------------------------------------------

    revalidatePath(`/admin/tickets/${id}`);
    revalidatePath('/admin/tickets');
    revalidatePath('/admin/analytics');
    return { success: true };
  } catch (error) {
    console.error('Failed to resolve ticket:', error);
    return { success: false, error: 'Failed to resolve ticket' };
  }
}

export async function resolveWithClosure(id: string, closureNote: string) {
  try {
    const author = await prisma.user.findFirst({
      where: { role: { in: ['AGENT', 'ADMIN'] } },
    });

    if (!author) throw new Error("No agent found to sign closure note");

    const ticket = await prisma.ticket.findUnique({ where: { id }, select: { assignedToId: true, handledBy: true } });

    await prisma.$transaction([
      // 1. Post the AI-generated closure note
      prisma.comment.create({
        data: {
          content: closureNote,
          isInternal: false,
          ticketId: id,
          authorId: author.id,
        }
      }),
      // 2. Resolve the ticket
      prisma.ticket.update({
        where: { id },
        data: {
          status: 'RESOLVED',
          resolvedAt: new Date(),
          updatedAt: new Date(),
        },
      })
    ]);

    // 3. Decrement Agent Load
    if (ticket?.assignedToId && ticket.handledBy !== 'AI') {
      await prisma.user.update({
        where: { id: ticket.assignedToId },
        data: { activeTicketCount: { decrement: 1 } }
      });
    }

    // Broadcast for Real-Time UI updates (Non-blocking)
    try {
      const { pusherServer } = await import('@/lib/pusher');
      await pusherServer.trigger(`ticket-${id}`, 'new-comment', { isInternal: false });
      await pusherServer.trigger('admin-alerts', 'ticket-resolved', { id });
    } catch (err) {
      console.warn("Pusher Sync Failed (resolveWithClosure):", err);
    }

    revalidatePath(`/admin/tickets/${id}`);
    revalidatePath('/admin/tickets');
    
    return { success: true };
  } catch (error) {
    console.error("Smart Resolve Error:", error);
    return { success: false, error: "Failed to finalize resolution" };
  }
}

export async function reopenTicket(id: string) {
  try {
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        status: 'OPEN',
        resolvedAt: null,
        updatedAt: new Date(),
      },
    });

    // Increment agent load back since the ticket is active again
    if (updatedTicket.assignedToId && updatedTicket.handledBy !== 'AI') {
      await prisma.user.update({
        where: { id: updatedTicket.assignedToId },
        data: { activeTicketCount: { increment: 1 } }
      });
    }

    // Fire Pusher Event (Non-blocking)
    try {
      const { pusherServer } = await import('@/lib/pusher');
      await pusherServer.trigger(`ticket-${id}`, 'status-updated', { status: 'OPEN' });
    } catch (err) {
      console.warn("Pusher Reopen Alert Failed:", err);
    }

    revalidatePath(`/admin/tickets/${id}`);
    revalidatePath('/admin/tickets');
    return { success: true };
  } catch (error) {
    console.error('Failed to reopen ticket:', error);
    return { success: false, error: 'Failed to reopen ticket' };
  }
}

export async function takeOverTicket(id: string) {
  try {
    const { getSessionUser } = await import('@/lib/auth');
    const user = await getSessionUser();

    if (!user || user.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized: Only administrators can take over tickets' };
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: { assignedTo: true }
    });

    if (!ticket) {
      return { success: false, error: 'Ticket not found' };
    }

    const previousAgentId = ticket.assignedToId;
    const handledByAI = ticket.handledBy === 'AI';

    const previousAgentName = ticket.assignedTo?.name || 'Unassigned';

    await prisma.$transaction(async (tx) => {
      // 1. Update the ticket agent
      await tx.ticket.update({
        where: { id },
        data: { 
          assignedToId: user.id,
          handledBy: 'ADMIN',
          status: 'IN_PROGRESS', 
          updatedAt: new Date()
        }
      });

      // 2. Add an internal audit note
      await tx.comment.create({
        data: {
          content: `[ADMIN OVERRIDE] Admin ${user.name} has taken over this ticket from ${previousAgentName}. Status set to ADMIN HANDLING.`,
          isInternal: true,
          ticketId: id,
          authorId: user.id
        }
      });

      // 3. Decrement previous human agent if applicable
      if (previousAgentId && !handledByAI) {
        await tx.user.update({
          where: { id: previousAgentId },
          data: { activeTicketCount: { decrement: 1 } }
        });
      }

      // 4. Increment Admin load
      await tx.user.update({
        where: { id: user.id },
        data: { activeTicketCount: { increment: 1 } }
      });
    });

    // Fire Pusher Event for UI sync
    try {
      await pusherServer.trigger('admin-alerts', 'ticket-assigned', {
        id: ticket.id,
        agentName: user.name,
      });
      await pusherServer.trigger(`ticket-${id}`, 'status-updated', { status: 'IN_PROGRESS' });
    } catch (err) {
      console.warn("Pusher Alert Failed (take-over):", err);
    }

    revalidatePath(`/admin/tickets/${id}`);
    revalidatePath('/admin/tickets');
    
    return { success: true };
  } catch (error) {
    console.error('Failed to take over ticket:', error);
    return { success: false, error: 'Failed to take over ticket' };
  }
}

export async function submitTicketFeedback(formData: FormData) {
  const ticketId = formData.get('ticketId') as string;
  const rating = parseInt(formData.get('rating') as string);
  const feedback = formData.get('feedback') as string;

  if (isNaN(rating) || rating < 1 || rating > 5) {
    return { success: false, error: 'Invalid rating. Please provide a score between 1 and 5.' };
  }

  try {
    await prisma.ticket.update({
      where: { id: ticketId },
      data: {
        rating,
        feedback,
      },
    });

    revalidatePath(`/dashboard/tickets/${ticketId}`);
    revalidatePath(`/admin/tickets/${ticketId}`);
    revalidatePath('/admin/analytics');
    
    return { success: true };
  } catch (error) {
    console.error('Failed to submit feedback:', error);
    return { success: false, error: 'Failed to submit feedback' };
  }
}

// createComment moved to src/lib/actions/comments.ts
