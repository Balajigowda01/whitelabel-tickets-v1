const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  console.log(`Found ${users.length} users. Syncing security protocols...`);

  for (const user of users) {
    // Only hash if it doesn't look like a hash (bcrypt hashes usually start with $2a$ or $2b$)
    if (!user.password.startsWith('$2a$') && !user.password.startsWith('$2b$')) {
      console.log(`Hashing password for: ${user.email}`);
      const hashedPassword = await bcrypt.hash('password123', 12);
      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword }
      });
    }
  }
  console.log('✅ All passwords synchronized and hashed.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
