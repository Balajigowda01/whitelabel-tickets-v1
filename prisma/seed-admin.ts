const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: 'admin@nexus.com' },
    update: {},
    create: {
      email: 'admin@nexus.com',
      name: 'System Administrator',
      password: 'admin',
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'agent@nexus.com' },
    update: {},
    create: {
      email: 'agent@nexus.com',
      name: 'Sarah (Agent)',
      password: 'agent',
      role: 'AGENT',
    },
  });

  // AI Agent Seed
  await prisma.user.upsert({
    where: { email: 'ai@nexus.com' },
    update: {},
    create: {
      email: 'ai@nexus.com',
      name: 'Nexus AI',
      password: 'ai',
      role: 'AGENT',
    },
  });

  console.log('Seeding complete: admin@nexus.com (pw: admin), agent@nexus.com (pw: agent), ai@nexus.com (pw: ai)');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
