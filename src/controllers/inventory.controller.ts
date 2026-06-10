import { NextFunction, Request, Response } from 'express';
import * as inventoryService from '../services/inventory.service.js';
import prisma from '../prisma/client.js';

export async function listInventory(req: Request, res: Response, next: NextFunction) {
  try {
    const inventory = await inventoryService.listInventory(req.user);
    res.json({ data: inventory });
  } catch (error) {
    next(error);
  }
}

export async function createInventory(req: Request, res: Response, next: NextFunction) {
  try {
    const inventory = await inventoryService.createInventory(req.user, req.body);
    res.status(201).json({ data: inventory });
  } catch (error) {
    next(error);
  }
}

export async function updateInventory(req: Request, res: Response, next: NextFunction) {
  try {
    const inventory = await inventoryService.updateInventory(Number(req.params.id), req.user, req.body);
    res.json({ data: inventory });
  } catch (error) {
    next(error);
  }
}

export const deleteInventory = async (req: Request, res: Response) => {
  const { id } = req.params;
  await prisma.inventory.delete({ where: { id: Number(id) } });
  res.json({ error: false, message: 'Inventory item deleted' });
};
