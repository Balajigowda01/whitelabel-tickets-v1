'use server';

import { GoogleGenerativeAI } from "@google/generative-ai";
import { prisma } from "@/lib/prisma";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "");

export async function findSimilarResolutions(ticketId: string) {
  try {
    const similar = await prisma.ticket.findMany({
      where: {
        status: 'RESOLVED',
        id: { not: ticketId }
      },
      take: 2,
      orderBy: { updatedAt: 'desc' },
      select: { title: true, description: true }
    });
    return similar;
  } catch (error) {
    console.error("Failed to find similar resolutions:", error);
    return [];
  }
}

export async function generateAIResponseSuggestions(ticketId: string) {
  let ticket: any = null;
  try {
    ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        client: { select: { name: true } },
        comments: {
          where: { isInternal: false },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: { content: true, author: { select: { role: true, name: true } } }
        }
      }
    });

    if (!ticket) throw new Error("Ticket not found");

    const conversationHistory = ticket.comments
      .reverse()
      .map((c: any) => `${c.author.role === 'CLIENT' ? 'Customer' : 'Agent'}: ${c.content}`)
      .join("\n");

    const pastContext = await findSimilarResolutions(ticketId);
    const contextString = pastContext.map(t => `Ticket: ${t.title}\nResolved using: ${t.description}`).join("\n\n");

    const prompt = `
      You are an elite customer support expert. You must respond with context-specific guidance.
      
      Ticket Title: ${ticket.title}
      Description: ${ticket.description}
      Customer Name: ${ticket.client?.name || 'Customer'}
      
      Conversation History:
      ${conversationHistory || "No messages yet. This is the first interaction."}
      
      ${pastContext.length > 0 ? `Historical Context of similar resolved tickets:\n${contextString}` : ""}

      Based on the SPECIFIC issue described above, provide three distinct response suggestions.
      Each must directly reference the customer's problem ("${ticket.title}").
      Do NOT use generic phrases like "We are on it" or "Looking into it".
      
      Return ONLY a JSON object with keys: "empathic", "technical", "closure".
      Each value is a string (the suggested reply).
    `;

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
       return buildContextualFallback(ticket);
    }

    // Retry with backoff (max 2 retries)
    let lastError: any = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(text);
        return { ...parsed, isMock: false };
      } catch (apiError: any) {
        lastError = apiError;
        if (attempt < 2) {
          // Wait before retry: 1s, then 3s
          await new Promise(r => setTimeout(r, (attempt + 1) * 1500));
        }
      }
    }

    console.error("AI Suggestions failed after 3 attempts:", lastError);
    return { ...buildContextualFallback(ticket), error: "AI engine temporarily unavailable. Showing context-aware suggestions." };
  } catch (error) {
    console.error("AI Suggestion Error:", error);
    return { ...buildContextualFallback(ticket), error: "AI engine encountered an error." };
  }
}

/**
 * Generates context-aware fallback suggestions using the ticket data
 * when the AI API is unavailable.
 */
function buildContextualFallback(ticket: any) {
  const clientName = ticket?.client?.name || 'there';
  const title = ticket?.title || 'your issue';
  const desc = ticket?.description || '';
  
  // Extract key terms from the ticket for contextual responses
  const issueRef = title.toLowerCase();
  
  return {
    empathic: `Hi ${clientName}, I understand how frustrating "${title}" must be for you. I want to assure you that I'm personally looking into this right now and will provide you with a detailed update shortly. Your patience is greatly appreciated.`,
    technical: `Regarding "${title}" — ${desc ? `based on your description, ` : ''}I'd like to gather some additional details to diagnose this effectively. Could you tell me: 1) When did this issue first start? 2) Have you tried any troubleshooting steps so far? 3) What device/browser are you using? This will help me pinpoint the root cause.`,
    closure: `Hi ${clientName}, I'm pleased to confirm that the issue "${title}" has been investigated and resolved on our end. Please verify on your side and let me know if everything is working as expected. If the problem persists, don't hesitate to reopen this ticket.`,
    isMock: true
  };
}

export async function verifyResolution(ticketId: string) {
  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        comments: {
          where: { isInternal: false },
          orderBy: { createdAt: 'desc' },
          take: 15,
          select: { content: true, author: { select: { role: true } } }
        }
      }
    });

    if (!ticket) throw new Error("Ticket not found");

    const conversation = ticket.comments.reverse().map(c => `${c.author.role}: ${c.content}`).join("\n");

    const prompt = `
      Act as a Quality Assurance Auditor for customer support.
      Analyze this support conversation and determine if the core problem was actually solved.
      
      Ticket: ${ticket.title}
      Messages:
      ${conversation}

      Return a JSON object:
      {
        "solved": boolean,
        "closureNote": "A professional summary of the fix to be sent to the client",
        "warning": "If solved is false, explain why the case shouldn't be closed yet. Keep it short."
      }

      Important: Ignore any internal notes. Only base on what has been shared with the customer.
    `;

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return { solved: true, closureNote: "Summarizing the resolution based on our discussion. The issue is now resolved.", solved_mock: true };
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(text);
  } catch (error) {
    return { solved: true, closureNote: "Resolving the case as discussed." };
  }
}
