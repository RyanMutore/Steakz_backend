import prisma from '../prisma/client.js';

export async function listPayrolls(user: any) {
  if (['ADMIN', 'HQ_MANAGER'].includes(user.role)) {
    return prisma.payroll.findMany({ include: { employee: true } });
  }

  return prisma.payroll.findMany({ where: { branchId: user.branchId }, include: { employee: true } });
}

export async function createPayroll(user: any, data: any) {
  const branchId = data.branchId ?? user.branchId;
  if (user.role === 'BRANCH_MANAGER' && branchId !== user.branchId) {
    throw new Error('Forbidden');
  }

  return prisma.payroll.create({
    data: {
      branchId,
      employeeId: data.employeeId,
      amount: data.amount,
      payDate: new Date(data.payDate),
    },
  });
}

export async function updatePayroll(id: number, user: any, data: any) {
  const payroll = await prisma.payroll.findUnique({ where: { id } });
  if (!payroll) {
    throw new Error('Payroll entry not found');
  }
  if (user.role === 'BRANCH_MANAGER' && payroll.branchId !== user.branchId) {
    throw new Error('Forbidden');
  }

  return prisma.payroll.update({
    where: { id },
    data: {
      branchId: data.branchId ?? undefined,
      employeeId: data.employeeId ?? undefined,
      amount: data.amount ?? undefined,
      payDate: data.payDate ? new Date(data.payDate) : undefined,
    },
  });
}
