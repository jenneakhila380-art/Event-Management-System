import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db';
import { getJwtSecret } from '../utils/jwtSecret';

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
    sessionId?: string;
  };
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Access token missing or invalid format' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const secret = getJwtSecret();

  try {
    const decoded = jwt.verify(token, secret) as {
      userId: number;
      email: string;
      role: string;
      sessionId?: string;
      purpose?: string;
    };
    // Two-factor challenge tokens are only valid for /2fa/verify-login, never as session tokens.
    if (decoded.purpose === '2fa') {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    if (decoded.sessionId) {
      const sessionRes = await query(
        `SELECT id FROM user_sessions
         WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL AND expires_at > NOW()`,
        [decoded.sessionId, decoded.userId]
      );
      if (sessionRes.rows.length === 0) {
        res.status(401).json({ error: 'Session expired or revoked. Please sign in again.' });
        return;
      }
      await query('UPDATE user_sessions SET last_active_at = NOW() WHERE id = $1', [decoded.sessionId]);
    }

    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function authorizeRoles(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        error: 'Access denied. Insufficient permissions.'
      });
      return;
    }
    next();
  };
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