const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@example.com';
  const password = '123456admin';
  const hashedPassword = await bcrypt.hash(password, 10);

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    console.log('✅ Utilisateur déjà existant.');
    return;
  }

  await prisma.user.create({
    data: {
      email,
      name: 'Admin',
      password: hashedPassword,
    },
  });

  console.log('✅ Admin créé avec succès !');
}

main()
  .catch((e) => console.error('❌ Erreur :', e))
  .finally(() => prisma.$disconnect());
