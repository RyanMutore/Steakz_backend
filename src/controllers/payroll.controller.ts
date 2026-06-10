import { NextFunction, Request, Response } from 'express';
import * as payrollService from '../services/payroll.service.js';

export async function listPayrolls(req: Request, res: Response, next: NextFunction) {
  try {
    const payrolls = await payrollService.listPayrolls(req.user);
    res.json({ data: payrolls });
  } catch (error) {
    next(error);
  }
}

export async function createPayroll(req: Request, res: Response, next: NextFunction) {
  try {
    const payroll = await payrollService.createPayroll(req.user, req.body);
    res.status(201).json({ data: payroll });
  } catch (error) {
    next(error);
  }
}

export async function updatePayroll(req: Request, res: Response, next: NextFunction) {
  try {
    const payroll = await payrollService.updatePayroll(Number(req.params.id), req.user, req.body);
    res.json({ data: payroll });
  } catch (error) {
    next(error);
  }
}
