const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
async function main() {
  const distinct = await p.$queryRawUnsafe(`SELECT DISTINCT brand FROM products WHERE brand IS NOT NULL AND TRIM(brand) != '' ORDER BY brand`);
  console.log('Distinct brands:', distinct.length);
  console.log(JSON.stringify(distinct.slice(0, 30), null, 2));
  p.$disconnect();
}
main().catch(e => { console.error(e.message); p.$disconnect(); });
