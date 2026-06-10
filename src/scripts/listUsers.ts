import prisma from '../prisma/client.js';

async function main() {
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, branchId: true },
  });
  const branches = await prisma.branch.findMany();
  const menuItems = await prisma.menuItem.findMany({
    select: { id: true, name: true, price: true, branchId: true, available: true },
  });
  console.log('USERS:', JSON.stringify(users, null, 2));
  console.log('BRANCHES:', JSON.stringify(branches, null, 2));
  console.log('MENU ITEMS:', JSON.stringify(menuItems, null, 2));
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
