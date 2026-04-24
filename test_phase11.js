const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runTests() {
  console.log("--- Phase 11 Test Suite ---");

  try {
    // 1. Setup Test Agents
    console.log("\n[1] Setting up Test Agents...");
    const alice = await prisma.user.upsert({
      where: { email: 'alice@test.com' },
      update: { role: 'AGENT', isAvailable: true, activeTicketCount: 0 },
      create: { name: 'Agent Alice', email: 'alice@test.com', password: 'password123', role: 'AGENT', isAvailable: true, activeTicketCount: 0 }
    });
    const bob = await prisma.user.upsert({
      where: { email: 'bob@test.com' },
      update: { role: 'AGENT', isAvailable: false, activeTicketCount: 0 },
      create: { name: 'Agent Bob', email: 'bob@test.com', password: 'password123', role: 'AGENT', isAvailable: false, activeTicketCount: 0 }
    });
    console.log(`Agents ready: Alice (Available), Bob (Unavailable)`);

    // 2. Test Escalation Logic (should go to Alice)
    console.log("\n[2] Testing Escalation Logic...");
    const client = await prisma.user.findFirst({ where: { role: 'CLIENT' } });
    if (!client) throw new Error("No client found in DB to create ticket");

    const ticket = await prisma.ticket.create({
      data: {
        title: "Test Escalation Ticket",
        description: "Testing load balancer",
        priority: "MEDIUM",
        status: "OPEN",
        clientId: client.id,
        handledBy: "AI"
      }
    });

    // Manually trigger escalation logic (simulating the server action)
    const { escalateToHuman } = require('./src/lib/actions/escalation');
    const result = await escalateToHuman(ticket.id);

    if (result.success && result.agentName === 'Agent Alice') {
      console.log("✅ SUCCESS: Ticket routed to Alice (the only available agent).");
    } else {
      console.log("❌ FAILURE: Ticket routed incorrectly.", result);
    }

    // 3. Test Load Balancing (Alice vs Bob when both available)
    console.log("\n[3] Testing Load Balancing (Alice has 1, Bob has 0)...");
    await prisma.user.update({ where: { id: bob.id }, data: { isAvailable: true, activeTicketCount: 0 } });
    
    const ticket2 = await prisma.ticket.create({
      data: {
        title: "Test Load Balancer Ticket",
        description: "Alice has 1, Bob has 0",
        priority: "HIGH",
        status: "OPEN",
        clientId: client.id,
        handledBy: "AI"
      }
    });

    const result2 = await escalateToHuman(ticket2.id);
    if (result2.success && result2.agentName === 'Agent Bob') {
      console.log("✅ SUCCESS: Ticket routed to Bob (least busy).");
    } else {
      console.log("❌ FAILURE: Load balancing failed.", result2);
    }

    // 4. Test Load Increment/Decrement
    console.log("\n[4] Testing Lifecycle Counts...");
    const bobReloaded = await prisma.user.findUnique({ where: { id: bob.id } });
    console.log(`Bob's Count: ${bobReloaded.activeTicketCount} (Expected: 1)`);

    // Simulate resolution
    const { resolveTicket } = require('./src/lib/actions/tickets');
    await resolveTicket(ticket2.id);
    const bobFinal = await prisma.user.findUnique({ where: { id: bob.id } });
    console.log(`Bob's Count after resolution: ${bobFinal.activeTicketCount} (Expected: 0)`);

    if (bobFinal.activeTicketCount === 0) {
      console.log("✅ SUCCESS: Active load decremented correctly.");
    } else {
      console.log("❌ FAILURE: Load count drift detected.");
    }

  } catch (err) {
    console.error("Test failed with error:", err);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();
