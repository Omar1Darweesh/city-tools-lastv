const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS store_trust_features (
      id SERIAL PRIMARY KEY,
      icon VARCHAR(50),
      title_en VARCHAR(100) NOT NULL,
      title_ar VARCHAR(100),
      subtitle_en VARCHAR(200),
      subtitle_ar VARCHAR(200),
      sort_order INTEGER DEFAULT 0,
      active BOOLEAN DEFAULT true,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  const rows = await prisma.$queryRawUnsafe(`SELECT COUNT(*)::int as cnt FROM store_trust_features`);
  if (rows[0].cnt === 0) {
    await prisma.$executeRawUnsafe(`
      INSERT INTO store_trust_features (icon, title_en, title_ar, subtitle_en, subtitle_ar, sort_order, active)
      VALUES
        ('Truck', 'Fast Delivery', 'شحن سريع', 'Within 24 hours', 'توصيل خلال 24 ساعة', 1, true),
        ('Shield', 'Guaranteed Quality', 'جودة مضمونة', 'Top brands only', 'من أفضل الماركات', 2, true),
        ('BadgePercent', 'Best Prices', 'أفضل الأسعار', 'Competitive pricing', 'أسعار تنافسية', 3, true),
        ('HeadphonesIcon', '24/7 Support', 'دعم 24/7', 'Always ready', 'فريق جاهز دائماً', 4, true),
        ('Package', 'Easy Returns', 'استرجاع سهل', '14-day return policy', 'سياسة استرجاع 14 يوم', 5, true),
        ('DollarSign', 'Cash on Delivery', 'الدفع عند الاستلام', 'Pay when you receive', 'ادفع عند الاستلام', 6, true),
        ('Zap', 'Official Warranty', 'ضمان رسمي', '100% genuine products', 'منتجات أصلية 100%', 7, true)
    `);
    console.log('Seeded default trust features');
  } else {
    console.log('Table already has', rows[0].cnt, 'rows');
  }
  console.log('Done');
}

main().catch(console.error).finally(() => prisma.$disconnect());
