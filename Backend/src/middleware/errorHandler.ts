import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err.stack);
  
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Duplicate entry violation' });
  }
  
  if (err.code === '23503') {
    return res.status(400).json({ error: 'Foreign key violation' });
  }
  
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};