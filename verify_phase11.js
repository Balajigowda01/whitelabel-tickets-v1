const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verify() {
  console.log("=== PHASE 11 VERIFICATION ===\n");

  try {
    // 1. Schema check
    const ticket = await prisma.ticket.findFirst({ select: { id: true, assignedToId: true, handledBy: true, lastEscalatedAt: true } });
    console.log("[1] Schema fields present:", ticket ? "PASS" : "FAIL (no tickets)");
    if (ticket) console.log("    Sample:", JSON.stringify(ticket));

    const user = await prisma.user.findFirst({ where: { role: 'AGENT' }, select: { id: true, name: true, isAvailable: true, activeTicketCount: true } });
    console.log("[2] User fields present:", user ? "PASS" : "FAIL (no agents)");
    if (user) console.log("    Sample:", JSON.stringify(user));

    // 2. Escalation logic test
    console.log("\n--- Escalation Engine Test ---");
    
    // Reset test state
    await prisma.user.deleteMany({ where: { email: { in: ['test_a@e2e.com', 'test_b@e2e.com'] } } });
    
    const agentA = await prisma.user.create({ data: { name: 'Agent A', email: 'test_a@e2e.com', password: 'x', role: 'AGENT', isAvailable: true, activeTicketCount: 3 } });
    const agentB = await prisma.user.create({ data: { name: 'Agent B', email: 'test_b@e2e.com', password: 'x', role: 'AGENT', isAvailable: true, activeTicketCount: 1 } });
    
    // Query: who should get the next ticket?
    const best = await prisma.user.findFirst({
      where: { role: 'AGENT', isAvailable: true, email: { in: ['test_a@e2e.com', 'test_b@e2e.com'] } },
      orderBy: { activeTicketCount: 'asc' }
    });
    console.log("[3] Least-busy agent:", best.name, "(count:", best.activeTicketCount + ")");
    console.log("    Expected: Agent B (count: 1)");
    console.log("    Result:", best.name === 'Agent B' ? "PASS" : "FAIL");

    // 3. Availability filter test
    console.log("\n--- Availability Filter Test ---");
    await prisma.user.update({ where: { id: agentB.id }, data: { isAvailable: false } });
    
    const bestWhenBOffline = await prisma.user.findFirst({
      where: { role: 'AGENT', isAvailable: true, email: { in: ['test_a@e2e.com', 'test_b@e2e.com'] } },
      orderBy: { activeTicketCount: 'asc' }
    });
    console.log("[4] With B offline, selected:", bestWhenBOffline.name);
    console.log("    Expected: Agent A (B is offline)");
    console.log("    Result:", bestWhenBOffline.name === 'Agent A' ? "PASS" : "FAIL");

    // 4. Increment/Decrement test
    console.log("\n--- Load Lifecycle Test ---");
    await prisma.user.update({ where: { id: agentA.id }, data: { activeTicketCount: { increment: 1 } } });
    const afterInc = await prisma.user.findUnique({ where: { id: agentA.id } });
    console.log("[5] After increment:", afterInc.activeTicketCount, "(expected 4)");
    console.log("    Result:", afterInc.activeTicketCount === 4 ? "PASS" : "FAIL");

    await prisma.user.update({ where: { id: agentA.id }, data: { activeTicketCount: { decrement: 1 } } });
    const afterDec = await prisma.user.findUnique({ where: { id: agentA.id } });
    console.log("[6] After decrement:", afterDec.activeTicketCount, "(expected 3)");
    console.log("    Result:", afterDec.activeTicketCount === 3 ? "PASS" : "FAIL");

    // 5. HandledBy enum test
    console.log("\n--- HandledBy Enum Test ---");
    const client = await prisma.user.findFirst({ where: { role: 'CLIENT' } });
    const testTicket = await prisma.ticket.create({
      data: { title: 'Enum Test', description: 'x', clientId: client.id, handledBy: 'ADMIN' }
    });
    console.log("[7] HandledBy set to ADMIN:", testTicket.handledBy === 'ADMIN' ? "PASS" : "FAIL");
    
    // Cleanup
    await prisma.ticket.delete({ where: { id: testTicket.id } });
    await prisma.user.deleteMany({ where: { email: { in: ['test_a@e2e.com', 'test_b@e2e.com'] } } });

    console.log("\n=== ALL TESTS COMPLETE ===");
  } catch (err) {
    console.error("TEST ERROR:", err.message);
  } finally {
    await prisma.$disconnect();
  }
}

verify();
