import 'dotenv/config'; // 1. Load environment variables
// 2. IMPORT DARI CUSTOM PATH (Sesuai schema.prisma Anda)
// Jika error, pastikan path "../lib/generated/prisma" sudah ada setelah generate
import { PrismaClient } from '../lib/generated/prisma'; 
import bcrypt from 'bcryptjs';

const db = new PrismaClient();

async function main() {
  // Hash password
  const hash = await bcrypt.hash('admin123', 10);

  // Upsert user
  const user = await db.user.upsert({
    where: { email: 'admin@portonext.com' },
    update: {}, // Jika sudah ada, tidak update apa-apa
    create: {
      email: 'admin@portonext.com',
      password: hash,
      name: 'Admin Portonext',
      role: 'ADMIN',
    },
  });

  console.log('✅ Admin siap:', user.email);
}

main()
  .catch((e) => {
    console.error('❌ Gagal seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });