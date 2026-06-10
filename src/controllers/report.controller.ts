import { Request, Response, NextFunction } from 'express';
import * as reportService from '../services/report.service.js';

export async function getBranchReport(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await reportService.getBranchReport(Number(req.params.branchId), req.user);
    res.json({ data: report });
  } catch (error) {
    next(error);
  }
}

export async function getCompanyReport(_req: Request, res: Response, next: NextFunction) {
  try {
    const report = await reportService.getCompanyReport();
    res.json({ data: report });
  } catch (error) {
    next(error);
  }
}
