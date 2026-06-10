import { OrderStatus } from '@prisma/client';
import prisma from '../prisma/client.js';

const chefStatuses = ['PREPARING', 'READY'] as const;
const waiterStatuses = ['SERVED', 'DELIVERED', 'PAID'] as const;

export async function createOrder(data: any) {
  return prisma.order.create({ data });
}

export async function listOrders(user: any, status?: string) {
  const filter: any = {};
  if (status) {
    filter.status = status as OrderStatus;
  }

  if (['ADMIN', 'HQ_MANAGER'].includes(user.role)) {
    return prisma.order.findMany({ where: filter });
  }

  if (['BRANCH_MANAGER', 'CHEF', 'WAITER'].includes(user.role)) {
    return prisma.order.findMany({ where: { branchId: user.branchId, ...filter } });
  }

  return prisma.order.findMany({ where: { customerEmail: user.email, ...filter } });
}

export async function getOrderById(id: number, user: any) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw new Error('Order not found');
  }

  if (['ADMIN', 'HQ_MANAGER'].includes(user.role)) {
    return order;
  }

  if (['BRANCH_MANAGER', 'CHEF', 'WAITER'].includes(user.role)) {
    if (order.branchId !== user.branchId) {
      throw new Error('Forbidden');
    }
    return order;
  }

  if (order.customerEmail !== user.email) {
    throw new Error('Forbidden');
  }

  return order;
}

export async function updateOrderStatus(id: number, status: string, user: any) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw new Error('Order not found');
  }

  if (['ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'].includes(user.role)) {
    return prisma.order.update({ where: { id }, data: { status: status as OrderStatus } });
  }

  if (user.role === 'CHEF') {
    if (!chefStatuses.includes(status as typeof chefStatuses[number])) {
      throw new Error('Chef can only update status to PREPARING or READY');
    }
    if (order.branchId !== user.branchId) {
      throw new Error('Forbidden');
    }
    return prisma.order.update({ where: { id }, data: { status: status as OrderStatus } });
  }

  if (user.role === 'WAITER') {
    if (!waiterStatuses.includes(status as typeof waiterStatuses[number])) {
      throw new Error('Waiter can only update status to SERVED or DELIVERED');
    }
    if (order.branchId !== user.branchId) {
      throw new Error('Forbidden');
    }
    return prisma.order.update({ where: { id }, data: { status: status as OrderStatus } });
  }

  throw new Error('Forbidden');
}
