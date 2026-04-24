const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const config = await prisma.systemConfig.upsert({
    where: { id: 'global' },
    update: {},
    create: {
      id: 'global',
      aiConfidenceThreshold: 0.8,
      autoCloseDays: 3,
      slaWarningHours: 24,
      webhookUrl: 'https://webhook.site/placeholder'
    }
  });
  console.log('System Config Initialized:', config);
  
  const org = await prisma.organization.upsert({
    where: { id: 'config' },
    update: {},
    create: {
       id: 'config',
       name: 'Support Nexus'
    }
  });
  console.log('Organization Initialized:', org);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
