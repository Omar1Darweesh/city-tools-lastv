const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const features = [
    { icon: 'Package', titleEn: 'Easy Returns', titleAr: 'استرجاع سهل', subtitleEn: '14-day return policy', subtitleAr: 'سياسة استرجاع 14 يوم', sortOrder: 5 },
    { icon: 'DollarSign', titleEn: 'Cash on Delivery', titleAr: 'الدفع عند الاستلام', subtitleEn: 'Pay when you receive', subtitleAr: 'ادفع عند الاستلام', sortOrder: 6 },
    { icon: 'Zap', titleEn: 'Official Warranty', titleAr: 'ضمان رسمي', subtitleEn: '100% genuine products', subtitleAr: 'منتجات أصلية 100%', sortOrder: 7 },
  ];

  for (const f of features) {
    await prisma.$executeRawUnsafe(
      `INSERT INTO store_trust_features (icon, title_en, title_ar, subtitle_en, subtitle_ar, sort_order, active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())`,
      f.icon, f.titleEn, f.titleAr, f.subtitleEn, f.subtitleAr, f.sortOrder
    );
    console.log(`Added: ${f.titleEn} (${f.icon})`);
  }
  console.log('Done');
}

main().catch(console.error).finally(() => prisma.$disconnect());
