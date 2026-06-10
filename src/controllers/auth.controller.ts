import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service.js';

function sanitize(user: any) {
  if (!user) return user;
  const { password, ...rest } = user;
  return rest;
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json({ data: sanitize(user) });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const token = await authService.authenticateUser(req.body);
    res.json({ token });
  } catch (error) {
    next(error);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    res.json({ data: sanitize(req.user) });
  } catch (error) {
    next(error);
  }
}
