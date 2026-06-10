import prisma from '../prisma/client.js';

export async function listBranches(user: any) {
  // Public access (no user): return all branches so the homepage/menu can render
  if (!user) {
    return prisma.branch.findMany();
  }
  if (['ADMIN', 'HQ_MANAGER'].includes(user.role)) {
    return prisma.branch.findMany();
  }
  return prisma.branch.findMany({ where: { id: user.branchId } });
}

export async function createBranch(data: any) {
  return prisma.branch.create({ data });
}

export async function getBranchById(id: number, user: any) {
  const branch = await prisma.branch.findUnique({
    where: { id },
    include: { menuItems: true, inventories: true, expenses: true, payrolls: true },
  });
  if (!branch) {
    throw new Error('Branch not found');
  }

  if (user && user.role === 'BRANCH_MANAGER' && branch.id !== user.branchId) {
    throw new Error('Forbidden');
  }

  return branch;
}
