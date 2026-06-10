import { Request, Response, NextFunction } from 'express';
import * as branchService from '../services/branch.service.js';
import prisma from '../prisma/client.js';

export async function getBranches(req: Request, res: Response, next: NextFunction) {
  try {
    const branches = await branchService.listBranches(req.user);
    res.json({ data: branches });
  } catch (error) {
    next(error);
  }
}

export async function createBranch(req: Request, res: Response, next: NextFunction) {
  try {
    const branch = await branchService.createBranch(req.body);
    res.status(201).json({ data: branch });
  } catch (error) {
    next(error);
  }
}

export async function getBranchDetails(req: Request, res: Response, next: NextFunction) {
  try {
    const branch = await branchService.getBranchById(Number(req.params.id), req.user);
    res.json({ data: branch });
  } catch (error) {
    next(error);
  }
}

export const deleteBranch = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  await prisma.$transaction([
    // 1. Delete all payrolls for the branch
    prisma.payroll.deleteMany({
      where: { branchId: Number(id) }
    }),
    // 2. Delete all expenses for the branch
    prisma.expense.deleteMany({
      where: { branchId: Number(id) }
    }),
    // 3. Delete all inventory for the branch
    prisma.inventory.deleteMany({
      where: { branchId: Number(id) }
    }),
    // 4. Delete all orders for the branch
    prisma.order.deleteMany({
      where: { branchId: Number(id) }
    }),
    // 5. Delete all reservations for the branch
    prisma.reservation.deleteMany({
      where: { branchId: Number(id) }
    }),
    // 6. Delete all menu items for the branch
    prisma.menuItem.deleteMany({
      where: { branchId: Number(id) }
    }),
    // 7. Update all users in the branch to set branchId to null
    prisma.user.updateMany({
      where: { branchId: Number(id) },
      data: { branchId: null }
    }),
    // 8. Delete the branch
    prisma.branch.delete({
      where: { id: Number(id) }
    })
  ]);
  
  res.json({ error: false, message: 'Branch deleted' });
};
