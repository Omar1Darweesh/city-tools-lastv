const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRawUnsafe(`ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS show_ratings BOOLEAN NOT NULL DEFAULT true`);
  console.log('Added show_ratings column');
  // Update existing ONLINE_STORE record
  await prisma.$executeRawUnsafe(`UPDATE platform_settings SET show_ratings = true WHERE platform = 'ONLINE_STORE'`);
  console.log('Set show_ratings = true for ONLINE_STORE');
  console.log('Done');
}

main().catch(console.error).finally(() => prisma.$disconnect());
