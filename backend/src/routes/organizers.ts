import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

function formatApplication(row: any) {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    organization: row.organization,
    organizationType: row.organization_type || '',
    website: row.website || '',
    experience: row.experience || '',
    description: row.description || '',
    eventCategories: Array.isArray(row.event_categories) ? row.event_categories : [],
    status: row.status,
    applicationDate: row.created_at,
    updatedAt: row.updated_at,
  };
}

// POST /api/organizers/apply
router.post('/apply', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      userId,
      name,
      email,
      phone,
      organization,
      organizationType,
      website,
      experience,
      description,
      eventCategories,
    } = req.body;

    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();
    const cleanOrg = String(organization || '').trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanOrg) {
      res.status(400).json({
        error: 'Name, email, phone number, and organization name are required.',
      });
      return;
    }

    const existingRes = await pool.query(
      'SELECT * FROM organizer_applications WHERE LOWER(email) = $1',
      [cleanEmail]
    );

    if (existingRes.rows.length > 0 && existingRes.rows[0].status !== 'Rejected') {
      const existing = existingRes.rows[0];
      res.status(409).json({
        error: `Your application is already ${existing.status}.`,
        application: formatApplication(existing),
      });
      return;
    }

    let resolvedUserId = userId ? Number(userId) : null;
    if (!resolvedUserId || Number.isNaN(resolvedUserId)) {
      const userRes = await pool.query(
        'SELECT id FROM users WHERE LOWER(email) = $1',
        [cleanEmail]
      );
      resolvedUserId = userRes.rows[0]?.id ?? null;
    } else {
      const userCheck = await pool.query('SELECT id FROM users WHERE id = $1', [resolvedUserId]);
      if (userCheck.rows.length === 0) {
        resolvedUserId = null;
      }
    }

    const categoriesArray = Array.isArray(eventCategories)
      ? eventCategories.map((c) => String(c).trim()).filter(Boolean)
      : [];

    const result = await pool.query(
      `INSERT INTO organizer_applications (
        user_id, name, email, phone, organization, organization_type,
        website, experience, description, event_categories, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Pending')
      ON CONFLICT (email) DO UPDATE SET
        user_id = COALESCE(EXCLUDED.user_id, organizer_applications.user_id),
        name = EXCLUDED.name,
        phone = EXCLUDED.phone,
        organization = EXCLUDED.organization,
        organization_type = EXCLUDED.organization_type,
        website = EXCLUDED.website,
        experience = EXCLUDED.experience,
        description = EXCLUDED.description,
        event_categories = EXCLUDED.event_categories,
        status = 'Pending',
        updated_at = CURRENT_TIMESTAMP
      RETURNING *`,
      [
        resolvedUserId,
        cleanName,
        cleanEmail,
        cleanPhone,
        cleanOrg,
        String(organizationType || '').trim() || null,
        String(website || '').trim() || null,
        String(experience || '').trim() || null,
        String(description || '').trim() || null,
        categoriesArray,
      ]
    );

    res.status(201).json({
      message: 'Organizer application submitted successfully.',
      application: formatApplication(result.rows[0]),
    });
  } catch (error) {
    console.error('Organizer apply error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/organizers/status?email=...
router.get('/status', async (req: Request, res: Response): Promise<void> => {
  try {
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!email) {
      res.status(400).json({ error: 'Email query parameter is required.' });
      return;
    }

    const result = await pool.query(
      'SELECT * FROM organizer_applications WHERE LOWER(email) = $1',
      [email]
    );

    if (result.rows.length === 0) {
      res.json({ application: null });
      return;
    }

    res.json({ application: formatApplication(result.rows[0]) });
  } catch (error) {
    console.error('Organizer status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
