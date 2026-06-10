import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import prisma from '../prisma/client.js';

export async function listUsers() {
  return prisma.user.findMany({ include: { branch: true } });
}

export async function getUserById(id: number, currentUser: any) {
  const record = await prisma.user.findUnique({ where: { id }, include: { branch: true } });
  if (!record) {
    throw new Error('User not found');
  }

  if (currentUser.role === 'BRANCH_MANAGER' && record.branchId !== currentUser.branchId) {
    throw new Error('Forbidden');
  }

  return record;
}

export async function createUser(data: any) {
  const hashed = await bcrypt.hash(data.password, 10);
  return prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      password: hashed,
      role: data.role as UserRole,
      branchId: data.branchId,
    },
  });
}

export async function updateUserRole(id: number, role: string, branchId?: number) {
  return prisma.user.update({
    where: { id },
    data: {
      role: role as UserRole,
      branchId: branchId ?? undefined,
    },
  });
}

export async function deleteUser(id: number) {
  return prisma.user.delete({ where: { id } });
}
