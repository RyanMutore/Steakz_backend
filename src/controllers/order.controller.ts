import { Request, Response, NextFunction } from 'express';
import * as orderService from '../services/order.service.js';

export async function createOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.createOrder(req.body);
    res.status(201).json({ data: order });
  } catch (error) {
    next(error);
  }
}

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const status = req.query.status ? String(req.query.status) : undefined;
    const orders = await orderService.listOrders(req.user, status);
    res.json({ data: orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.getOrderById(Number(req.params.id), req.user);
    res.json({ data: order });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await orderService.updateOrderStatus(Number(req.params.id), req.body.status, req.user);
    res.json({ data: order });
  } catch (error) {
    next(error);
  }
}
