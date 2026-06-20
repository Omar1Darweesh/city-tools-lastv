const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
async function main() {
  // Simulate the getTrustedBrands logic
  const products = await p.product.findMany({
    where: { active: true },
    select: { brand: true },
  });
  const brandMap = new Map();
  for (const prod of products) {
    if (prod.brand && prod.brand.trim() !== '') {
      const key = prod.brand.toLowerCase().trim();
      if (brandMap.has(key)) {
        brandMap.get(key).count++;
      } else {
        brandMap.set(key, { original: prod.brand, count: 1 });
      }
    }
  }
  console.log('Brand entries from products:', brandMap.size);
  console.log('Result:', Array.from(brandMap.entries()).map(([key, { original, count }]) => ({
    id: key.replace(/\s+/g, '-'),
    name: original,
    productCount: count,
  })));
  p.$disconnect();
}
main().catch(e => { console.error(e.message); p.$disconnect(); });
