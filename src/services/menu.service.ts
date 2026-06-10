import prisma from '../prisma/client.js';

export async function listMenuItems(branchId?: number) {
  return prisma.menuItem.findMany({
    where: {
      available: true,
      branchId: branchId ?? undefined,
    },
  });
}

export async function getMenuItemById(id: number) {
  return prisma.menuItem.findUnique({ where: { id } });
}

export async function createMenuItem(user: any, data: any) {
  const branchId = data.branchId ?? user.branchId;
  if (user.role === 'BRANCH_MANAGER' && branchId !== user.branchId) {
    throw new Error('Forbidden');
  }

  return prisma.menuItem.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      available: data.available ?? true,
      branchId,
    },
  });
}

export async function updateMenuItem(id: number, user: any, data: any) {
  const item = await prisma.menuItem.findUnique({ where: { id } });
  if (!item) {
    throw new Error('Menu item not found');
  }
  if (user.role === 'BRANCH_MANAGER' && item.branchId !== user.branchId) {
    throw new Error('Forbidden');
  }

  return prisma.menuItem.update({
    where: { id },
    data: {
      name: data.name ?? undefined,
      description: data.description ?? undefined,
      price: data.price ?? undefined,
      available: data.available ?? undefined,
    },
  });
}
