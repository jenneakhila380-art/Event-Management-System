import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { authenticate, authorizeAdmin } from '../middleware/auth';

const router = Router();

// POST /api/reports - Public / user report submission
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { eventId, contentTitle, contentType, reportedBy, reason } = req.body;

    const cleanTitle = String(contentTitle || '').trim();
    const cleanReason = String(reason || '').trim();
    const cleanReporter = String(reportedBy || 'Anonymous User').trim();

    if (!cleanTitle || !cleanReason) {
      res.status(400).json({ error: 'Content title and reason are required.' });
      return;
    }

    let resolvedEventId: number | null = null;
    if (eventId && !Number.isNaN(Number(eventId))) {
      const evCheck = await pool.query('SELECT id FROM events WHERE id = $1', [Number(eventId)]);
      if (evCheck.rows.length > 0) {
        resolvedEventId = evCheck.rows[0].id;
      }
    }

    const insertRes = await pool.query(
      `INSERT INTO reports (event_id, content_title, content_type, reported_by, reason, status)
       VALUES ($1, $2, $3, $4, $5, 'Pending')
       RETURNING
         id AS "reportId",
         event_id AS "eventId",
         content_title AS "contentTitle",
         content_type AS "contentType",
         reported_by AS "reportedBy",
         reason,
         status,
         created_at AS "reportDate"`,
      [resolvedEventId, cleanTitle, String(contentType || 'Event').trim(), cleanReporter, cleanReason]
    );

    res.status(201).json({
      message: 'Report submitted successfully.',
      report: insertRes.rows[0],
    });
  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/reports - Admin only
router.get(
  '/',
  authenticate,
  authorizeAdmin,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await pool.query(`
        SELECT
          id AS "reportId",
          event_id AS "eventId",
          content_title AS "contentTitle",
          content_type AS "contentType",
          reported_by AS "reportedBy",
          reason,
          status,
          created_at AS "reportDate",
          updated_at AS "updatedAt"
        FROM reports
        ORDER BY created_at DESC
      `);

      res.json({ reports: result.rows });
    } catch (error) {
      console.error('Error fetching reports:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// PATCH /api/reports/:id - Admin only
router.patch(
  '/:id',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (status !== 'Pending' && status !== 'Reviewed' && status !== 'Resolved') {
        res.status(400).json({ error: 'Invalid report status.' });
        return;
      }

      const updateRes = await pool.query(
        `UPDATE reports
         SET status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING
           id AS "reportId",
           event_id AS "eventId",
           content_title AS "contentTitle",
           content_type AS "contentType",
           reported_by AS "reportedBy",
           reason,
           status,
           created_at AS "reportDate"`,
        [status, id]
      );

      if (updateRes.rows.length === 0) {
        res.status(404).json({ error: 'Report not found.' });
        return;
      }

      res.json({
        message: `Report marked as ${status}.`,
        report: updateRes.rows[0],
      });
    } catch (error) {
      console.error('Error updating report:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// DELETE /api/reports/:id - Admin only
router.delete(
  '/:id',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const delRes = await pool.query('DELETE FROM reports WHERE id = $1 RETURNING id', [id]);

      if (delRes.rows.length === 0) {
        res.status(404).json({ error: 'Report not found.' });
        return;
      }

      res.json({ message: 'Report deleted successfully.', reportId: id });
    } catch (error) {
      console.error('Error deleting report:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
