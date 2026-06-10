import { NextFunction, Request, Response } from 'express';
import * as userService from '../services/user.service.js';
import prisma from '../prisma/client.js';

export async function listUsers(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await userService.listUsers();
    res.json({ data: users });
  } catch (error) {
    next(error);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json({ data: user });
  } catch (error) {
    next(error);
  }
}

export async function getUserById(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.getUserById(Number(req.params.id), req.user);
    res.json({ data: user });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.updateUserRole(Number(req.params.id), req.body.role, req.body.branchId);
    res.json({ data: user });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    await userService.deleteUser(Number(req.params.id));
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, email, branchId } = req.body;
  const updated = await prisma.user.update({
    where: { id: Number(id) },
    data: { name, email, branchId: branchId ? Number(branchId) : undefined },
  });
  res.json({ error: false, data: updated });
};
