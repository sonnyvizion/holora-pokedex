import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void {
  console.error(err.stack);
  res.status(500).json({
    error: {
      code: 'internal_error',
      message: err.message || 'Une erreur interne est survenue',
      timestamp: new Date().toISOString()
    }
  });
}
