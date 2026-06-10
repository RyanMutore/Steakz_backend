import { NextFunction, Request, Response } from 'express';

export default function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  const status = err instanceof Error && 'status' in err ? (err as any).status : 500;
  const message = err instanceof Error ? err.message : 'Internal Server Error';

  res.status(typeof status === 'number' ? status : 500).json({
    error: true,
    message,
  });
}
