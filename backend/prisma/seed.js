const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main(){
  // Clear
  await prisma.note.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  const password = await bcrypt.hash('password', 10);

  const acme = await prisma.tenant.create({
    data: {
      name: 'Acme',
      slug: 'acme',
      plan: 'FREE',
      users: {
        create: [
          { email: 'admin@acme.test', password, role: 'ADMIN' },
          { email: 'user@acme.test', password, role: 'MEMBER' }
        ]
      },
      notes: {
        create: [
          { title: 'Acme Note 1', content: 'Acme content 1', owner: { connect: { email: 'admin@acme.test' } } },
        ]
      }
    },
    include: { users: true }
  });

  const globex = await prisma.tenant.create({
    data: {
      name: 'Globex',
      slug: 'globex',
      plan: 'FREE',
      users: {
        create: [
          { email: 'admin@globex.test', password, role: 'ADMIN' },
          { email: 'user@globex.test', password, role: 'MEMBER' }
        ]
      },
      notes: {
        create: [
          { title: 'Globex Note 1', content: 'Globex content 1', owner: { connect: { email: 'admin@globex.test' } } },
        ]
      }
    },
    include: { users: true }
  });

  console.log({ acme: acme.slug, globex: globex.slug });
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
