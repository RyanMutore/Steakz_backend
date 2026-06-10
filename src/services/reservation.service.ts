import prisma from '../prisma/client.js';

export async function createReservation(user: any, data: any) {
  return prisma.reservation.create({
    data: {
      customerName: data.customerName ?? user.name,
      customerEmail: data.customerEmail ?? user.email,
      branchId: data.branchId,
      userId: user.id,
      guests: data.guests,
      reservedAt: new Date(data.reservedAt),
    },
  });
}

export async function listReservations(user: any) {
  if (['ADMIN', 'HQ_MANAGER'].includes(user.role)) {
    return prisma.reservation.findMany();
  }

  if (user.role === 'BRANCH_MANAGER') {
    return prisma.reservation.findMany({ where: { branchId: user.branchId } });
  }

  if (user.role === 'WAITER') {
    return prisma.reservation.findMany({ where: { branchId: user.branchId } });
  }

  return prisma.reservation.findMany({ where: { userId: user.id } });
}
