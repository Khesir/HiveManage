import { NextFunction, Response, Request } from 'express';

import { verifyAuthToken } from '@/lib/jwt';

export async function AuthGuard(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const environment = process.env.NODE_ENV || 'development';
  if (environment === 'development') {
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res
      .status(401)
      .json({ message: 'Missing or invalid Authorization header' });
  }

  const token = authHeader.split(' ')[1];
  try {
    verifyAuthToken(token);
    next();
  } catch (error) {
    console.error('AuthGuard error:', error);
    return res
      .status(401)
      .json({ message: 'Unauthorized. Authentication failed.' });
  }
}
