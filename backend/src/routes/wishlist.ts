import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/wishlist - Get logged-in user's wishlist
router.get(
  '/',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: 'Please log in.' });
        return;
      }

      const result = await query(
        `SELECT
           w.id AS wishlist_id,
           w.created_at AS saved_at,
           e.*
         FROM wishlists w
         JOIN events e ON w.event_id = e.id
         WHERE w.user_id = $1
         ORDER BY w.created_at DESC`,
        [userId]
      );

      res.json({
        success: true,
        wishlist: result.rows
      });
    } catch (error) {
      console.error('Get wishlist error:', error);
      res.status(500).json({ error: 'Failed to fetch wishlist.' });
    }
  }
);

// POST /api/wishlist - Save an event
router.post(
  '/',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const eventId = Number(req.body.eventId);

      if (!userId) {
        res.status(401).json({ error: 'Please log in.' });
        return;
      }

      if (!Number.isInteger(eventId) || eventId < 1) {
        res.status(400).json({ error: 'Invalid event ID.' });
        return;
      }

      const event = await query(
        'SELECT id FROM events WHERE id = $1',
        [eventId]
      );

      if (event.rows.length === 0) {
        res.status(404).json({ error: 'Event not found.' });
        return;
      }

      const result = await query(
        `INSERT INTO wishlists (user_id, event_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, event_id) DO NOTHING
         RETURNING *`,
        [userId, eventId]
      );

      if (result.rows.length === 0) {
        res.status(409).json({ error: 'Event already saved.' });
        return;
      }

      res.status(201).json({
        success: true,
        message: 'Event saved to wishlist.',
        wishlist: result.rows[0]
      });
    } catch (error) {
      console.error('Save wishlist error:', error);
      res.status(500).json({ error: 'Failed to save event.' });
    }
  }
);

// DELETE /api/wishlist/:eventId - Remove saved event
router.delete(
  '/:eventId',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const eventId = Number(req.params.eventId);

      if (!userId) {
        res.status(401).json({ error: 'Please log in.' });
        return;
      }

      if (!Number.isInteger(eventId) || eventId < 1) {
        res.status(400).json({ error: 'Invalid event ID.' });
        return;
      }

      const result = await query(
        `DELETE FROM wishlists
         WHERE user_id = $1 AND event_id = $2
         RETURNING id`,
        [userId, eventId]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Saved event not found.' });
        return;
      }

      res.json({
        success: true,
        message: 'Event removed from wishlist.'
      });
    } catch (error) {
      console.error('Remove wishlist error:', error);
      res.status(500).json({ error: 'Failed to remove event.' });
    }
  }
);

export default router;