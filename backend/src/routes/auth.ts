import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { generateTotpSecret, verifyTotp, buildOtpauthUri } from '../utils/totp';
import { getJwtSecret } from '../utils/jwtSecret';

const router = Router();

const JWT_SECRET = () => getJwtSecret();

// Short-lived token issued after a correct password when 2FA is enabled.
// It is only accepted by /api/auth/2fa/verify-login (see middleware/auth.ts).
function issueTwoFactorChallenge(userId: number): string {
  return jwt.sign({ userId, purpose: '2fa' }, JWT_SECRET(), { expiresIn: '5m' });
}

function publicUser(row: any) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    created_at: row.created_at
  };
}

async function createUserSession(
  user: { id: number; email: string; role: string },
  req: Request
): Promise<string> {
  const sessionId = crypto.randomUUID();
  const userAgent = (req.headers['user-agent'] || 'Unknown device').slice(0, 500);
  const forwarded = req.headers['x-forwarded-for'];
  const ipAddress = (
    Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0] || req.ip || ''
  )
    .trim()
    .slice(0, 100);

  await query(
    `INSERT INTO user_sessions (id, user_id, user_agent, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, NOW() + INTERVAL '7 days')`,
    [sessionId, user.id, userAgent, ipAddress || null]
  );

  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role, sessionId },
    JWT_SECRET(),
    { expiresIn: '7d' }
  );
}

// POST /api/auth/signup
router.post('/signup', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, acceptedTerms } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required' });
      return;
    }

    if (acceptedTerms !== true) {
      res.status(400).json({ error: 'You must accept the Terms of Service and Privacy Policy to create an account.' });
      return;
    }

    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (existingUser.rows.length > 0) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRole = role === 'organizer' ? 'organizer' : 'attendee';

    const insertResult = await query(
      `INSERT INTO users (name, email, password_hash, role, terms_accepted_at, privacy_accepted_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       RETURNING id, name, email, role, created_at`,
      [name.trim(), email.toLowerCase().trim(), passwordHash, userRole]
    );

    const user = insertResult.rows[0];
    const token = await createUserSession(user, req);

    res.status(201).json({
      message: 'User registered successfully',
      user,
      token
    });
  } catch (err: any) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const userResult = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase().trim()]);
    if (userResult.rows.length === 0) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const user = userResult.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (user.twofa_enabled) {
      res.json({
        requires2fa: true,
        challengeToken: issueTwoFactorChallenge(user.id)
      });
      return;
    }

    const token = await createUserSession(user, req);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      },
      token
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/google - Verify real Google ID token & login/signup
router.post('/google', async (req: Request, res: Response): Promise<void> => {
  try {
    const { credential } = req.body;

    if (!credential || typeof credential !== 'string') {
      res.status(400).json({ error: 'Google ID token (credential) is required.' });
      return;
    }

    const googleRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );

    if (!googleRes.ok) {
      res.status(401).json({ error: 'Invalid or expired Google account token.' });
      return;
    }

    const payload = (await googleRes.json()) as {
      email?: string;
      email_verified?: string | boolean;
      name?: string;
      aud?: string;
    };

    const configuredClientId = process.env.GOOGLE_CLIENT_ID;
    if (configuredClientId && payload.aud !== configuredClientId) {
      res.status(401).json({ error: 'Google token audience mismatch.' });
      return;
    }

    const isVerified = payload.email_verified === true || payload.email_verified === 'true';
    if (!payload.email || !isVerified) {
      res.status(401).json({ error: 'Google account email is not verified.' });
      return;
    }

    const email = payload.email.toLowerCase().trim();
    const displayName = (payload.name || email.split('@')[0]).trim();

    let userResult = await query(
      'SELECT id, name, email, role, created_at, twofa_enabled FROM users WHERE LOWER(email) = $1',
      [email]
    );

    let user;
    if (userResult.rows.length > 0) {
      user = userResult.rows[0];
    } else {
      const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
      const insertResult = await query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'attendee')
         RETURNING id, name, email, role, created_at`,
        [displayName, email, randomPasswordHash]
      );
      user = insertResult.rows[0];
    }

    if (user.twofa_enabled) {
      res.json({
        requires2fa: true,
        challengeToken: issueTwoFactorChallenge(user.id)
      });
      return;
    }

    const token = await createUserSession(user, req);

    res.json({
      message: 'Google sign-in successful',
      user: publicUser(user),
      token,
    });
  } catch (err: any) {
    console.error('Google auth error:', err);
    res.status(500).json({ error: 'Unable to verify Google login right now.' });
  }
});

// POST /api/auth/2fa/verify-login - exchange password challenge + TOTP code for a session
router.post('/2fa/verify-login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { challengeToken, code } = req.body;
    if (!challengeToken || typeof challengeToken !== 'string' || !code) {
      res.status(400).json({ error: 'Challenge token and code are required.' });
      return;
    }

    let payload: any;
    try {
      payload = jwt.verify(challengeToken, JWT_SECRET());
    } catch {
      res.status(401).json({ error: 'Verification expired. Please sign in again.' });
      return;
    }
    if (payload.purpose !== '2fa') {
      res.status(401).json({ error: 'Invalid verification token.' });
      return;
    }

    const result = await query(
      'SELECT id, name, email, role, created_at, twofa_secret, twofa_enabled FROM users WHERE id = $1',
      [payload.userId]
    );
    const user = result.rows[0];
    if (!user || !user.twofa_enabled || !user.twofa_secret) {
      res.status(401).json({ error: 'Two-factor authentication is not enabled for this account.' });
      return;
    }

    if (!verifyTotp(user.twofa_secret, String(code).trim())) {
      res.status(401).json({ error: 'Invalid verification code.' });
      return;
    }

    const token = await createUserSession(user, req);
    res.json({ message: 'Login successful', user: publicUser(user), token });
  } catch (err: any) {
    console.error('2FA verify-login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/auth/2fa/status (Protected)
router.get('/2fa/status', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query('SELECT twofa_enabled FROM users WHERE id = $1', [req.user?.userId]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ enabled: result.rows[0].twofa_enabled === true });
  } catch (err: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/2fa/setup (Protected) - creates a pending secret; 2FA is not active until enabled
router.post('/2fa/setup', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query('SELECT email, twofa_enabled FROM users WHERE id = $1', [req.user?.userId]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    if (result.rows[0].twofa_enabled) {
      res.status(409).json({ error: '2FA is already enabled. Disable it first to set up a new device.' });
      return;
    }

    const secret = generateTotpSecret();
    await query('UPDATE users SET twofa_secret = $1 WHERE id = $2', [secret, req.user?.userId]);

    res.json({
      secret,
      otpauthUri: buildOtpauthUri(secret, result.rows[0].email)
    });
  } catch (err: any) {
    console.error('2FA setup error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/2fa/enable (Protected) - confirms the pending secret with a valid code
router.post('/2fa/enable', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { code } = req.body;
    const result = await query('SELECT twofa_secret, twofa_enabled FROM users WHERE id = $1', [req.user?.userId]);
    const row = result.rows[0];

    if (!row || !row.twofa_secret) {
      res.status(400).json({ error: 'Start 2FA setup first.' });
      return;
    }
    if (row.twofa_enabled) {
      res.status(409).json({ error: '2FA is already enabled.' });
      return;
    }
    if (!verifyTotp(row.twofa_secret, String(code ?? '').trim())) {
      res.status(400).json({ error: 'Invalid verification code. Check the time on your device and try again.' });
      return;
    }

    await query('UPDATE users SET twofa_enabled = true WHERE id = $1', [req.user?.userId]);
    res.json({ message: 'Two-factor authentication is now enabled.' });
  } catch (err: any) {
    console.error('2FA enable error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/2fa/disable (Protected) - requires password and a current code
router.post('/2fa/disable', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { password, code } = req.body;
    const result = await query('SELECT password_hash, twofa_secret, twofa_enabled FROM users WHERE id = $1', [req.user?.userId]);
    const row = result.rows[0];

    if (!row || !row.twofa_enabled) {
      res.status(400).json({ error: '2FA is not enabled.' });
      return;
    }
    const passwordOk = typeof password === 'string' && (await bcrypt.compare(password, row.password_hash));
    if (!passwordOk || !verifyTotp(row.twofa_secret, String(code ?? '').trim())) {
      res.status(401).json({ error: 'Password or verification code is incorrect.' });
      return;
    }

    await query('UPDATE users SET twofa_enabled = false, twofa_secret = NULL WHERE id = $1', [req.user?.userId]);
    res.json({ message: 'Two-factor authentication has been disabled.' });
  } catch (err: any) {
    console.error('2FA disable error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/logout (Protected) - revoke current session
router.post('/logout', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.sessionId) {
      await query(
        'UPDATE user_sessions SET revoked_at = NOW() WHERE id = $1 AND user_id = $2',
        [req.user.sessionId, req.user.userId]
      );
    }
    res.json({ message: 'Signed out successfully.' });
  } catch (err: any) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/logout-all (Protected) - revoke all other active sessions (or all if includeCurrent=true)
router.post('/logout-all', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const includeCurrent = req.body?.includeCurrent === true;
    if (includeCurrent || !req.user?.sessionId) {
      await query(
        'UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL',
        [req.user?.userId]
      );
    } else {
      await query(
        'UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = $1 AND id <> $2 AND revoked_at IS NULL',
        [req.user?.userId, req.user.sessionId]
      );
    }
    res.json({ message: includeCurrent ? 'Signed out from all devices.' : 'Signed out from all other devices.' });
  } catch (err: any) {
    console.error('Logout-all error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/auth/sessions (Protected) - list active sessions for the current user
router.get('/sessions', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT id, user_agent, ip_address, created_at, last_active_at, expires_at
       FROM user_sessions
       WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > NOW()
       ORDER BY last_active_at DESC`,
      [req.user?.userId]
    );
    const sessions = result.rows.map((row: any) => ({
      ...row,
      isCurrent: row.id === req.user?.sessionId
    }));
    res.json({ sessions });
  } catch (err: any) {
    console.error('List sessions error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/auth/sessions/:sessionId (Protected) - revoke a specific session
router.delete('/sessions/:sessionId', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { sessionId } = req.params;
    const result = await query(
      `UPDATE user_sessions
       SET revoked_at = NOW()
       WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL
       RETURNING id`,
      [sessionId, req.user?.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Session not found or already revoked.' });
      return;
    }
    res.json({ message: 'Session revoked.', revokedCurrent: sessionId === req.user?.sessionId });
  } catch (err: any) {
    console.error('Revoke session error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/auth/me (Protected)
router.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userResult = await query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [req.user?.userId]
    );

    if (userResult.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user: userResult.rows[0], sessionId: req.user?.sessionId || null });
  } catch (err: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
