const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const user = await p.user.findUnique({ 
    where: { email: 'admin@system.com' }, 
    select: { password: true, role: true } 
  });
  console.log(JSON.stringify(user));
  
  // Check if password is hashed
  const isHashed = user && user.password.startsWith('$2');
  console.log('Is bcrypt hash:', isHashed);
  
  if (!isHashed && user) {
    // Hash the plaintext password
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash('password123', 12);
    await p.user.update({ where: { email: 'admin@system.com' }, data: { password: hashed } });
    console.log('Admin password hashed successfully');
    
    // Also hash Agent Sarah
    const sarah = await p.user.findUnique({ where: { email: 'sarah@system.com' } });
    if (sarah) {
      await p.user.update({ where: { email: 'sarah@system.com' }, data: { password: await bcrypt.hash('password123', 12) } });
      console.log('Agent Sarah password hashed');
    }
    
    // Hash all client passwords too
    const clients = await p.user.findMany({ where: { role: 'CLIENT' } });
    for (const c of clients) {
      if (!c.password.startsWith('$2')) {
        await p.user.update({ where: { id: c.id }, data: { password: await bcrypt.hash('password123', 12) } });
        console.log('Hashed password for:', c.email);
      }
    }
  }
  
  await p.$disconnect();
}

main();
