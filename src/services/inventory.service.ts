import prisma from '../prisma/client.js';

export async function listInventory(user: any) {
  if (['ADMIN', 'HQ_MANAGER'].includes(user.role)) {
    return prisma.inventory.findMany();
  }

  return prisma.inventory.findMany({ where: { branchId: user.branchId } });
}

export async function createInventory(user: any, data: any) {
  const branchId = data.branchId ?? user.branchId;
  return prisma.inventory.create({
    data: {
      branchId,
      item: data.item,
      quantity: data.quantity,
      unit: data.unit,
    },
  });
}

export async function updateInventory(id: number, user: any, data: any) {
  const record = await prisma.inventory.findUnique({ where: { id } });
  if (!record) {
    throw new Error('Inventory record not found');
  }

  if (!['ADMIN', 'HQ_MANAGER'].includes(user.role) && record.branchId !== user.branchId) {
    throw new Error('Forbidden');
  }

  return prisma.inventory.update({
    where: { id },
    data: {
      item: data.item ?? undefined,
      quantity: data.quantity ?? undefined,
      unit: data.unit ?? undefined,
    },
  });
}
