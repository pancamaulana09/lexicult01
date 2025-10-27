import { PrismaClient } from '@prisma/client';
import seedHanaStories from '@/prisma/seed/stories/hana-stories.cts';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed process...');
  
  // Jalankan seed untuk cerita bertema Hana
  await seedHanaStories();
  
  console.log('Seed process completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });