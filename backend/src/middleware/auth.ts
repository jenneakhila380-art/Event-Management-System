import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwtSecret';

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Access token missing or invalid format' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const secret = getJwtSecret();

  try {
    const decoded = jwt.verify(token, secret) as { userId: number; email: string; role: string; purpose?: string };
    // Two-factor challenge tokens are only valid for /2fa/verify-login, never as session tokens.
    if (decoded.purpose === '2fa') {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
export function authorizeAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({
      error: 'Access denied. Admin privileges required.'
    });
    return;
  }

  next();
}