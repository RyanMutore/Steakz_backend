import prisma from '../prisma/client.js';

export async function listExpenses(user: any) {
  if (['ADMIN', 'HQ_MANAGER'].includes(user.role)) {
    return prisma.expense.findMany();
  }
  return prisma.expense.findMany({ where: { branchId: user.branchId } });
}

export async function createExpense(user: any, data: any) {
  const branchId = data.branchId ?? user.branchId;
  if (user.role === 'BRANCH_MANAGER' && branchId !== user.branchId) {
    throw new Error('Forbidden');
  }

  return prisma.expense.create({
    data: {
      branchId,
      description: data.description,
      amount: data.amount,
      incurredAt: new Date(data.incurredAt),
    },
  });
}

export async function updateExpense(id: number, user: any, data: any) {
  const expense = await prisma.expense.findUnique({ where: { id } });
  if (!expense) {
    throw new Error('Expense not found');
  }
  if (user.role === 'BRANCH_MANAGER' && expense.branchId !== user.branchId) {
    throw new Error('Forbidden');
  }

  return prisma.expense.update({
    where: { id },
    data: {
      description: data.description ?? undefined,
      amount: data.amount ?? undefined,
      incurredAt: data.incurredAt ? new Date(data.incurredAt) : undefined,
    },
  });
}
