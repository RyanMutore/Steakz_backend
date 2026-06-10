import { NextFunction, Request, Response } from 'express';
import * as expenseService from '../services/expense.service.js';

export async function listExpenses(req: Request, res: Response, next: NextFunction) {
  try {
    const expenses = await expenseService.listExpenses(req.user);
    res.json({ data: expenses });
  } catch (error) {
    next(error);
  }
}

export async function createExpense(req: Request, res: Response, next: NextFunction) {
  try {
    const expense = await expenseService.createExpense(req.user, req.body);
    res.status(201).json({ data: expense });
  } catch (error) {
    next(error);
  }
}

export async function updateExpense(req: Request, res: Response, next: NextFunction) {
  try {
    const expense = await expenseService.updateExpense(Number(req.params.id), req.user, req.body);
    res.json({ data: expense });
  } catch (error) {
    next(error);
  }
}
