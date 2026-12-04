import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/notifications - Fetch logged-in user's notifications
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ error: 'Please log in.' });
      return;
    }

    const result = await query(
      `SELECT id, event_id, title, message, type, is_read, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [authUser.userId]
    );

    res.json({
      notifications: result.rows,
      unreadCount: result.rows.filter((n: any) => !n.is_read).length
    });
  } catch (err) {
    console.error('Fetch notifications error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/notifications/:id/read - Mark one notification as read
router.put('/:id/read', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ error: 'Please log in.' });
      return;
    }

    const result = await query(
      `UPDATE notifications
       SET is_read = true
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [req.params.id, authUser.userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }

    res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    console.error('Mark notification read error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/notifications/read-all - Mark all notifications as read
router.put('/read-all', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ error: 'Please log in.' });
      return;
    }

    await query(
      `UPDATE notifications
       SET is_read = true
       WHERE user_id = $1 AND is_read = false`,
      [authUser.userId]
    );

    res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    console.error('Mark all notifications error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/notifications/:id - Delete notification
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ error: 'Please log in.' });
      return;
    }

    const result = await query(
      `DELETE FROM notifications
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, authUser.userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }

    res.json({ message: 'Notification deleted successfully.' });
  } catch (err) {
    console.error('Delete notification error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
