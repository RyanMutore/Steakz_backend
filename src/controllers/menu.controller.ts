import { Request, Response, NextFunction } from 'express';
import * as menuService from '../services/menu.service.js';
import prisma from '../prisma/client.js';

export async function listMenu(req: Request, res: Response, next: NextFunction) {
  try {
    const branchId = req.query.branchId ? Number(req.query.branchId) : undefined;
    const menu = await menuService.listMenuItems(branchId);
    res.json({ data: menu });
  } catch (error) {
    next(error);
  }
}

export async function getMenuItem(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await menuService.getMenuItemById(Number(req.params.id));
    res.json({ data: item });
  } catch (error) {
    next(error);
  }
}

export async function createMenuItem(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await menuService.createMenuItem(req.user, req.body);
    res.status(201).json({ data: item });
  } catch (error) {
    next(error);
  }
}

export async function updateMenuItem(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await menuService.updateMenuItem(Number(req.params.id), req.user, req.body);
    res.json({ data: item });
  } catch (error) {
    next(error);
  }
}

export const deleteMenuItem = async (req: Request, res: Response) => {
  const { id } = req.params;
  await prisma.menuItem.delete({ where: { id: Number(id) } });
  res.json({ error: false, message: 'Menu item deleted' });
};
