import { Router, Response } from 'express';
import { pool } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import upload from '../middleware/upload';

const router = Router();

// POST /api/events/:id/image
// Admin or event owner can upload an event image
router.post(
  '/:id/image',
  authenticate,
  upload.single('image'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const eventId = Number(req.params.id);

      if (!Number.isInteger(eventId) || eventId <= 0) {
        res.status(400).json({ error: 'Invalid event ID.' });
        return;
      }

      if (!req.user || !['admin', 'organizer'].includes(req.user.role.toLowerCase())) {
        res.status(403).json({ error: 'Only admins and organizers can upload event images.' });
        return;
      }

      if (!req.file) {
        res.status(400).json({ error: 'Please select an image.' });
        return;
      }

      const eventResult = await pool.query(
        'SELECT id, created_by FROM events WHERE id = $1',
        [eventId]
      );

      if (eventResult.rows.length === 0) {
        res.status(404).json({ error: 'Event not found.' });
        return;
      }

      const event = eventResult.rows[0];

      if (
        req.user.role.toLowerCase() !== 'admin' &&
        Number(event.created_by) !== Number(req.user.userId)
      ) {
        res.status(403).json({
          error: 'You can only upload images for your own events.'
        });
        return;
      }

      const imageUrl = `/uploads/${req.file.filename}`;

      await pool.query(
        'UPDATE events SET image_url = $1 WHERE id = $2',
        [imageUrl, eventId]
      );

      res.json({
        message: 'Event image uploaded successfully.',
        image_url: imageUrl
      });
    } catch (error) {
      console.error('Event image upload error:', error);
      res.status(500).json({ error: 'Unable to upload event image.' });
    }
  }
);

export default router;