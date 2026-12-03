import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/feedback/:eventId - Get feedback for an event
router.get('/:eventId', async (req, res: Response): Promise<void> => {
  try {
    const eventId = Number(req.params.eventId);

    if (!Number.isInteger(eventId) || eventId < 1) {
      res.status(400).json({ error: 'Invalid event ID' });
      return;
    }

    const result = await query(
      `SELECT
         f.id,
         f.event_id,
         f.user_id,
         f.rating,
         f.review,
         f.created_at,
         u.name AS attendee_name
       FROM event_feedback f
       JOIN users u ON f.user_id = u.id
       WHERE f.event_id = $1
       ORDER BY f.created_at DESC`,
      [eventId]
    );

    const summary = await query(
      `SELECT
         COUNT(*)::INTEGER AS total_reviews,
         COALESCE(ROUND(AVG(rating), 1), 0) AS average_rating
       FROM event_feedback
       WHERE event_id = $1`,
      [eventId]
    );

    res.json({
      success: true,
      feedback: result.rows,
      summary: summary.rows[0]
    });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

// POST /api/feedback/:eventId - Submit feedback
router.post(
  '/:eventId',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const eventId = Number(req.params.eventId);
      const rating = Number(req.body.rating);
      const review = String(req.body.review || '').trim();

      if (!userId) {
        res.status(401).json({ error: 'Please log in to submit feedback' });
        return;
      }

      if (!Number.isInteger(eventId) || eventId < 1) {
        res.status(400).json({ error: 'Invalid event ID' });
        return;
      }

      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        res.status(400).json({ error: 'Rating must be between 1 and 5' });
        return;
      }

      const eventCheck = await query(
        'SELECT id FROM events WHERE id = $1',
        [eventId]
      );

      if (eventCheck.rows.length === 0) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const bookingCheck = await query(
        `SELECT id FROM registrations
         WHERE event_id = $1
           AND user_id = $2
           AND LOWER(COALESCE(payment_status, '')) IN ('completed', 'successful', 'paid')
         LIMIT 1`,
        [eventId, userId]
      );

      if (bookingCheck.rows.length === 0) {
        res.status(403).json({
          error: 'You must have a completed booking for this event to submit feedback'
        });
        return;
      }

      const existingFeedback = await query(
        `SELECT id FROM event_feedback
         WHERE event_id = $1 AND user_id = $2`,
        [eventId, userId]
      );

      if (existingFeedback.rows.length > 0) {
        res.status(409).json({
          error: 'You have already submitted feedback for this event'
        });
        return;
      }

      const result = await query(
        `INSERT INTO event_feedback
           (event_id, user_id, rating, review)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [eventId, userId, rating, review]
      );

      res.status(201).json({
        success: true,
        message: 'Feedback submitted successfully',
        feedback: result.rows[0]
      });
    } catch (error: any) {
      console.error('Submit feedback error:', error);

      if (error.code === '23505') {
        res.status(409).json({
          error: 'You have already submitted feedback for this event'
        });
        return;
      }

      res.status(500).json({ error: 'Failed to submit feedback' });
    }
  }
);

export default router;