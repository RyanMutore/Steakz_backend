import bcrypt from 'bcryptjs';
import prisma from '../prisma/client.js';

async function ensureUser(
  email: string,
  name: string,
  role: 'CUSTOMER' | 'CHEF' | 'WAITER' | 'BRANCH_MANAGER' | 'HQ_MANAGER' | 'ADMIN',
  password: string,
  branchId?: number
) {
  const hashed = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { email },
    update: { name, role, password: hashed, branchId: branchId ?? null },
    create: { email, name, role, password: hashed, branchId: branchId ?? null },
  });
}

async function ensureBranch(name: string, address: string) {
  return prisma.branch.upsert({
    where: { name },
    create: { name, address },
    update: { address },
  });
}

async function ensureMenu(branchId: number, items: { name: string; description: string; price: number }[]) {
  await prisma.menuItem.deleteMany({ where: { branchId } });
  for (const it of items) {
    await prisma.menuItem.create({ data: { ...it, branchId, available: true } });
  }
}

async function ensureInventory(branchId: number, rows: { item: string; quantity: number; unit: string }[]) {
  await prisma.inventory.deleteMany({ where: { branchId } });
  for (const r of rows) {
    await prisma.inventory.create({ data: { ...r, branchId } });
  }
}

const CANONICAL_BRANCHES = [
  { name: 'Steakz Borrowdale', address: 'Borrowdale Village, Harare' },
  { name: 'Steakz Avondale', address: 'Avondale Shopping Centre, Harare' },
  { name: 'Steakz Helensvale', address: 'Helensvale Avenue, Harare' },
  { name: 'Steakz Daylesford', address: 'Daylesford Centre, Harare' },
  { name: 'Steakz Crowhill', address: 'Crowhill Road, Harare' },
] as const;

const SHARED_MENU = [
  {
    name: 'Dry-Aged Ribeye',
    description: '14oz 28-day dry-aged ribeye, charred over hardwood, finished with smoked sea salt.',
    price: 64,
  },
  {
    name: 'Wagyu Filet Mignon',
    description: '8oz A5 Wagyu filet, seared and rested, served with bone marrow butter.',
    price: 92,
  },
  {
    name: 'Tomahawk for Two',
    description: '32oz dry-aged tomahawk, sliced tableside, finished with rosemary and garlic confit.',
    price: 145,
  },
  {
    name: 'Charred Octopus',
    description: 'Spanish octopus over white bean purée, salsa verde, smoked paprika oil.',
    price: 28,
  },
  {
    name: 'Truffle Steak Tartare',
    description: 'Hand-cut beef tenderloin, black truffle, quail yolk, brioche toast points.',
    price: 32,
  },
  {
    name: 'Bone Marrow & Toast',
    description: 'Roasted bone marrow, parsley caper relish, charred sourdough.',
    price: 22,
  },
  {
    name: 'Lobster Mac & Cheese',
    description: 'Cavatappi, Maine lobster, aged gruyère, brûléed parmesan crust.',
    price: 34,
  },
  {
    name: 'Crispy Brussels Sprouts',
    description: 'Fried Brussels, calabrian chili, candied lardon, lemon.',
    price: 14,
  },
  {
    name: 'Burnt Basque Cheesecake',
    description: 'Caramelized cheesecake, crème fraîche, macerated berries.',
    price: 16,
  },
];

const HOUSE_EXTRA: Record<string, { name: string; description: string; price: number }[]> = {
  'Steakz Borrowdale': [
    {
      name: 'Borrowdale Biltong Board',
      description: 'House-cured biltong, droëwors, droë vrugte, with toasted ciabatta.',
      price: 24,
    },
  ],
  'Steakz Avondale': [
    {
      name: 'Avondale Peri-Peri Prawns',
      description: 'Mozambican peri-peri prawns, lemon butter, charred lime, focaccia.',
      price: 38,
    },
  ],
  'Steakz Helensvale': [
    {
      name: 'Helensvale Game Trio',
      description: 'Eland, kudu and impala medallions over wild mushroom jus.',
      price: 58,
    },
  ],
  'Steakz Daylesford': [
    {
      name: 'Daylesford Farm Salad',
      description: 'Local greens, goat cheese, candied pecans, apple cider vinaigrette.',
      price: 18,
    },
  ],
  'Steakz Crowhill': [
    {
      name: 'Crowhill Smoked Brisket',
      description: '12-hour applewood-smoked brisket, burnt-end glaze, slaw, pretzel bun.',
      price: 32,
    },
  ],
};

async function main() {
  console.log('Seeding Steakz database...');

  // Remove any branches that aren't in the canonical PRD list
  const canonicalNames = CANONICAL_BRANCHES.map((b) => b.name);
  const stale = await prisma.branch.findMany({ where: { NOT: { name: { in: canonicalNames } } } });
  for (const b of stale) {
    console.log(`Removing non-canonical branch "${b.name}" (id=${b.id})`);
    // Cascade: clear all dependents before removing the branch
    await prisma.menuItem.deleteMany({ where: { branchId: b.id } });
    await prisma.inventory.deleteMany({ where: { branchId: b.id } });
    await prisma.expense.deleteMany({ where: { branchId: b.id } });
    await prisma.payroll.deleteMany({ where: { branchId: b.id } });
    await prisma.reservation.deleteMany({ where: { branchId: b.id } });
    await prisma.order.deleteMany({ where: { branchId: b.id } });
    await prisma.user.updateMany({ where: { branchId: b.id }, data: { branchId: null } });
    await prisma.branch.delete({ where: { id: b.id } });
  }

  // Upsert canonical branches
  const branches: Record<string, number> = {};
  for (const b of CANONICAL_BRANCHES) {
    const row = await ensureBranch(b.name, b.address);
    branches[b.name] = row.id;
  }

  // Staff: 1 admin, 1 HQ, 5 branch managers, 1 chef + 1 waiter at Borrowdale
  await ensureUser('admin@steakz.test', 'Steakz Admin', 'ADMIN', 'admin123');
  await ensureUser('hq@steakz.test', 'HQ Manager', 'HQ_MANAGER', 'hq123');
  await ensureUser('manager.borrowdale@steakz.test', 'Tendai Borrowdale', 'BRANCH_MANAGER', 'manager123', branches['Steakz Borrowdale']);
  await ensureUser('manager.avondale@steakz.test', 'Rumbi Avondale', 'BRANCH_MANAGER', 'manager123', branches['Steakz Avondale']);
  await ensureUser('manager.helensvale@steakz.test', 'Farai Helensvale', 'BRANCH_MANAGER', 'manager123', branches['Steakz Helensvale']);
  await ensureUser('manager.daylesford@steakz.test', 'Chipo Daylesford', 'BRANCH_MANAGER', 'manager123', branches['Steakz Daylesford']);
  await ensureUser('manager.crowhill@steakz.test', 'Tatenda Crowhill', 'BRANCH_MANAGER', 'manager123', branches['Steakz Crowhill']);
  await ensureUser('chef.borrowdale@steakz.test', 'Chef Carla', 'CHEF', 'chef123', branches['Steakz Borrowdale']);
  await ensureUser('waiter.borrowdale@steakz.test', 'Wally Waiter', 'WAITER', 'waiter123', branches['Steakz Borrowdale']);
  await ensureUser('customer@example.com', 'Test Customer', 'CUSTOMER', 'customer123');

  // Menus: every branch gets the shared menu plus its own house special
  for (const b of CANONICAL_BRANCHES) {
    const id = branches[b.name];
    const extras = HOUSE_EXTRA[b.name] ?? [];
    await ensureMenu(id, [...SHARED_MENU, ...extras]);
  }

  // Inventory for each branch
  const baseInventory = [
    { item: 'Ribeye (28-day)', quantity: 18, unit: 'kg' },
    { item: 'Wagyu Filet A5', quantity: 5, unit: 'kg' },
    { item: 'Octopus', quantity: 6, unit: 'kg' },
    { item: 'Bone Marrow', quantity: 24, unit: 'pieces' },
    { item: 'Lobster', quantity: 8, unit: 'kg' },
    { item: 'Brussels Sprouts', quantity: 10, unit: 'kg' },
  ];
  for (const b of CANONICAL_BRANCHES) {
    await ensureInventory(branches[b.name], baseInventory);
  }

  const counts = {
    branches: await prisma.branch.count(),
    users: await prisma.user.count(),
    menuItems: await prisma.menuItem.count(),
    inventory: await prisma.inventory.count(),
  };
  console.log('Done.', counts);
  console.log('\nBranches seeded:');
  for (const b of CANONICAL_BRANCHES) {
    console.log(`  ${b.name.padEnd(20)} (id=${branches[b.name]})  ${b.address}`);
  }
  console.log('\nLogin credentials:');
  console.log('  admin@steakz.test                  / admin123      (ADMIN)');
  console.log('  hq@steakz.test                     / hq123         (HQ_MANAGER)');
  console.log('  manager.borrowdale@steakz.test     / manager123    (BRANCH_MANAGER, Borrowdale)');
  console.log('  manager.avondale@steakz.test       / manager123    (BRANCH_MANAGER, Avondale)');
  console.log('  manager.helensvale@steakz.test     / manager123    (BRANCH_MANAGER, Helensvale)');
  console.log('  manager.daylesford@steakz.test     / manager123    (BRANCH_MANAGER, Daylesford)');
  console.log('  manager.crowhill@steakz.test       / manager123    (BRANCH_MANAGER, Crowhill)');
  console.log('  chef.borrowdale@steakz.test        / chef123       (CHEF, Borrowdale)');
  console.log('  waiter.borrowdale@steakz.test      / waiter123     (WAITER, Borrowdale)');
  console.log('  customer@example.com               / customer123   (CUSTOMER)');

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
