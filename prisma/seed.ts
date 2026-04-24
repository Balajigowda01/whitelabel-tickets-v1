import { PrismaClient, Role, TicketStatus, Priority, HandlingType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Initializing Master Seed Execution...');

  // 1. Cleanup
  await prisma.comment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemConfig.deleteMany();
  await prisma.organization.deleteMany();

  // 2. Security Protocol: Hash Default Passwords
  const hashedPassword = await bcrypt.hash('password123', 12);

  // 3. Create Staff & Admin (The Workforce)
  const admin = await prisma.user.create({
    data: { email: 'admin@nexus.com', name: 'Master Admin', password: hashedPassword, role: Role.ADMIN }
  });

  const agents = await Promise.all([
    prisma.user.create({ data: { email: 'agent1@nexus.com', name: 'Agent Sarah', password: hashedPassword, role: Role.AGENT } }),
    prisma.user.create({ data: { email: 'agent2@nexus.com', name: 'Agent Michael', password: hashedPassword, role: Role.AGENT } }),
    prisma.user.create({ data: { email: 'agent3@nexus.com', name: 'Agent Elena', password: hashedPassword, role: Role.AGENT } }),
  ]);

  const client = await prisma.user.create({
    data: { email: 'test@client.com', name: 'John Doe', password: hashedPassword, role: Role.CLIENT }
  });

  // 4. Initialize Policy & Branding
  await prisma.systemConfig.create({
    data: { id: 'global', aiConfidenceThreshold: 0.8, slaWarningHours: 24, autoCloseDays: 3 }
  });

  await prisma.organization.create({
    data: { id: 'config', name: 'Support Nexus', primaryColor: '#6366f1', accentColor: '#4f46e5' }
  });

  // 5. Generate 60 realistic Enterprise Tickets
  console.log('🎫 Generating 60 Realistic Enterprise Tickets...');

  const scenarios = [
    { title: 'OAuth Token Expiration Failure', desc: 'Critical: Production tokens are expiring prematurely causing auth loops.' },
    { title: 'Latent API Response in US-EAST', desc: 'Latency spikes observed in US-EAST region endpoints (avg 400ms).' },
    { title: 'Database Connection Pool Exhaustion', desc: 'Seeing ETIMEDOUT errors during peak load on the read replica.' },
    { title: 'Stripe Webhook Verification Failure', desc: 'Invoices are marked as unpaid despite successful transactions.' },
    { title: 'Customer Account Wipe Request', desc: 'GDPR Compliance: User requested full account deletion and data export.' },
    { title: 'Edge Function Cold Start Latency', desc: 'Middlware execution taking >500ms on first request after idle.' },
    { title: 'Broken CSS Grid on Safari iOS', desc: 'The dashboard layout collapses on Safari 17 mobile browsers.' },
    { title: 'Rate Limit Bypass Vulnerability', desc: 'Security: API gateway allowing more than 100 req/sec from single IP.' },
  ];

  const feedbackBank = [
    'Amazing support! Resolved in minutes.',
    'Agent was helpful but issue took a while to diagnose.',
    'Found a workaround myself, but the follow-up was good.',
    'Technically excellent resolution. Very impressed.',
    'Polite and professional response from the team.',
  ];

  for (let i = 0; i < 60; i++) {
    const scenario = scenarios[i % scenarios.length];
    
    // Type-Safe Status Distribution for 60 records
    let status: TicketStatus = TicketStatus.OPEN;
    if (i < 35) status = TicketStatus.RESOLVED;
    else if (i < 45) status = TicketStatus.CLOSED;
    else if (i < 55) status = TicketStatus.IN_PROGRESS;
    
    const handling = i % 10 === 0 ? HandlingType.AI : (i % 3 === 0 ? HandlingType.ADMIN : HandlingType.AGENT);
    
    // Time-series randomization (within last 30 days)
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - daysAgo);

    const agent = agents[i % agents.length];

    const ticket = await prisma.ticket.create({
      data: {
        title: `${scenario.title} #${1000 + i}`,
        description: scenario.desc,
        status,
        priority: i % 4 === 0 ? Priority.URGENT : (i % 2 === 0 ? Priority.HIGH : Priority.MEDIUM),
        handledBy: handling,
        clientId: client.id,
        assignedToId: status !== TicketStatus.OPEN ? (handling === HandlingType.ADMIN ? admin.id : agent.id) : null,
        createdAt,
        resolvedAt: status === TicketStatus.RESOLVED ? new Date() : null,
        rating: status === TicketStatus.RESOLVED ? Math.floor(Math.random() * 5) + 1 : null,
        feedback: status === TicketStatus.RESOLVED ? feedbackBank[i % feedbackBank.length] : null,
      }
    });

    // Update agent load for active tickets
    if (status !== TicketStatus.RESOLVED && status !== TicketStatus.CLOSED && ticket.assignedToId) {
       await prisma.user.update({
         where: { id: ticket.assignedToId },
         data: { activeTicketCount: { increment: 1 } }
       });
    }
  }

  console.log('✅ 60 Realistic Tickets Synthesized and seeded.');
  console.log('🌟 Master Seed Execution Complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
