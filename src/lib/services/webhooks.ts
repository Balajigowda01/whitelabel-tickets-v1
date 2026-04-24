import { prisma } from "@/lib/prisma";

export async function fireTicketResolvedWebhook(ticket: any) {
  try {
    const config = await prisma.systemConfig.findUnique({ where: { id: 'global' } });
    const webhookUrl = config?.webhookUrl;

    if (!webhookUrl || webhookUrl === "https://webhook.site/placeholder") {
      console.log("⚠️ No valid webhook URL configured. Skipping webhook call.");
      return;
    }

    console.log(`🚀 Firing 'TICKET_RESOLVED' webhook to: ${webhookUrl}`);
    
    // In search of maximum professional observability
    const payload = {
      event: 'TICKET_RESOLVED',
      timestamp: new Date().toISOString(),
      source: 'Support Nexus Engine',
      data: {
        ticketId: ticket.id,
        title: ticket.title,
        customer: ticket.client?.name || ticket.client?.email,
        assignedAgent: ticket.assignedTo?.name || 'Unassigned',
        resolutionTimestamp: ticket.resolvedAt || new Date().toISOString()
      }
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Nexus-Event': 'TICKET_RESOLVED'
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`❌ Webhook destination returned error: ${response.status}`);
    } else {
      console.log(`✅ Webhook event dispatched and acknowledged by destination.`);
    }
  } catch (error) {
    console.warn("❌ Webhook Engine Network Error:", error instanceof Error ? error.message : "Connection failed");
  }
}
