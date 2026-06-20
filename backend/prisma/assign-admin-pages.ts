import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PAGE_KEYS = [
    'expenses',
    'backup',
    'stock',
    'customer-accounts',
    'stock-adjustment',
];

async function main() {
    const admin = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
    if (!admin) {
        throw new Error('ADMIN role not found');
    }

    for (const key of PAGE_KEYS) {
        const page = await prisma.page.findUnique({ where: { key } });
        if (!page) {
            console.log(`Skip (missing): ${key}`);
            continue;
        }

        await prisma.rolePage.upsert({
            where: {
                roleId_pageId: { roleId: admin.id, pageId: page.id },
            },
            update: {},
            create: { roleId: admin.id, pageId: page.id },
        });
        console.log(`Assigned: ${key}`);
    }

    console.log('Done.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
