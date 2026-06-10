import bcrypt from 'bcryptjs';
import prisma from '../src/prisma/client.ts';

type BranchSeed = {
  name: string;
  address: string;
};

type MenuItemSeed = {
  name: string;
  price: number;
  description: string;
};

const branches: BranchSeed[] = [
  { name: 'Steakz Borrowdale', address: 'Borrowdale Road Harare' },
  { name: 'Steakz Avondale', address: 'Avondale Road Harare' },
  { name: 'Steakz Helensvale', address: 'Helensvale Avenue Harare' },
  { name: 'Steakz Daylesford', address: 'Daylesford Centre Harare' },
  { name: 'Steakz Crowhill', address: 'Crowhill Road Harare' },
];

const menuItems: MenuItemSeed[] = [
  { name: 'Ribeye Steak', price: 19.99, description: 'Ribeye Steak' },
  { name: 'Filet Mignon', price: 24.99, description: 'Filet Mignon' },
  { name: 'Wagyu Burger', price: 14.99, description: 'Wagyu Burger' },
  { name: 'Truffle Fries', price: 6.99, description: 'Truffle Fries' },
  { name: 'Lobster Tail', price: 29.99, description: 'Lobster Tail' },
];

const inventoryItems = [
  { item: 'Wagyu Beef A5', quantity: 25, unit: 'kg' },
  { item: 'Black Truffle', quantity: 5, unit: 'kg' },
  { item: 'Himalayan Pink Salt', quantity: 10, unit: 'kg' },
  { item: 'Aged Parmesan', quantity: 8, unit: 'kg' },
  { item: 'Lobster', quantity: 15, unit: 'kg' },
  { item: 'Vintage Red Wine', quantity: 50, unit: 'bottles' },
  { item: 'Saffron', quantity: 2, unit: 'kg' },
  { item: 'Foie Gras', quantity: 6, unit: 'kg' },
  { item: 'Kobe Beef', quantity: 20, unit: 'kg' },
  { item: 'Truffle Oil', quantity: 12, unit: 'L' },
];

const branchRoles = ['CHEF', 'WAITER', 'BRANCH_MANAGER'] as const;

async function main() {
  const passwordHashes = {
    ADMIN: await bcrypt.hash('admin123', 10),
    HQ_MANAGER: await bcrypt.hash('hqmanager123', 10),
    BRANCH_MANAGER: await bcrypt.hash('branchmanager123', 10),
    CHEF: await bcrypt.hash('chef123', 10),
    WAITER: await bcrypt.hash('waiter123', 10),
  } as const;

  await prisma.user.upsert({
    where: { email: 'admin@steakz.com' },
    update: {
      name: 'Super Admin',
      role: 'ADMIN',
      password: passwordHashes.ADMIN,
      branchId: null,
    },
    create: {
      email: 'admin@steakz.com',
      name: 'Super Admin',
      password: passwordHashes.ADMIN,
      role: 'ADMIN',
    },
  });

  for (const branch of branches) {
    const createdBranch = await prisma.branch.upsert({
      where: { name: branch.name },
      update: { address: branch.address },
      create: { name: branch.name, address: branch.address },
    });

    const branchKey = branch.name.split(' ')[1].toLowerCase();

    for (const role of branchRoles) {
      const normalizedRole = role.toLowerCase();
      const roleLabel = normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1).replace('_', ' ');
      const userEmail = `${normalizedRole}.${branchKey}@steakz.com`;
      const userName = `${roleLabel} ${branchKey.charAt(0).toUpperCase() + branchKey.slice(1)}`;

      await prisma.user.upsert({
        where: { email: userEmail },
        update: {
          name: userName,
          role,
          password: passwordHashes[role],
          branchId: createdBranch.id,
        },
        create: {
          email: userEmail,
          name: userName,
          password: passwordHashes[role],
          role,
          branchId: createdBranch.id,
        },
      });
    }

    for (const menuItem of menuItems) {
      const existingMenuItem = await prisma.menuItem.findFirst({
        where: {
          branchId: createdBranch.id,
          name: menuItem.name,
        },
      });

      if (existingMenuItem) {
        await prisma.menuItem.update({
          where: { id: existingMenuItem.id },
          data: {
            price: menuItem.price,
            description: menuItem.description,
            available: true,
          },
        });
      } else {
        await prisma.menuItem.create({
          data: {
            name: menuItem.name,
            description: menuItem.description,
            price: menuItem.price,
            branchId: createdBranch.id,
          },
        });
      }
    }

    for (const inventoryItem of inventoryItems) {
      const existingInventory = await prisma.inventory.findFirst({
        where: {
          branchId: createdBranch.id,
          item: inventoryItem.item,
        },
      });

      if (existingInventory) {
        await prisma.inventory.update({
          where: { id: existingInventory.id },
          data: {
            quantity: inventoryItem.quantity,
            unit: inventoryItem.unit,
          },
        });
      } else {
        await prisma.inventory.create({
          data: {
            branchId: createdBranch.id,
            item: inventoryItem.item,
            quantity: inventoryItem.quantity,
            unit: inventoryItem.unit,
          },
        });
      }
    }
  }

  await prisma.user.upsert({
    where: { email: 'hq@steakz.com' },
    update: {
      name: 'HQ Manager',
      role: 'HQ_MANAGER',
      password: passwordHashes.HQ_MANAGER,
      branchId: null,
    },
    create: {
      email: 'hq@steakz.com',
      name: 'HQ Manager',
      password: passwordHashes.HQ_MANAGER,
      role: 'HQ_MANAGER',
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
