import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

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

// GET /api/organizers/events - Logged-in organizer's events
router.get('/events', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const result = await pool.query(
      `SELECT
         id,
         title,
         category,
         event_date AS "eventDate",
         event_date,
         start_time AS "startTime",
         end_time AS "endTime",
         location,
         price,
         COALESCE(total_tickets, 100) AS "totalTickets",
         COALESCE(status, 'Published') AS status,
         is_featured,
         description,
         created_by,
         created_at
       FROM events
       WHERE created_by = $1
       ORDER BY id DESC`,
      [userId]
    );
    res.json({ events: result.rows });
  } catch (error) {
    console.error('Error fetching organizer events:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/organizers/bookings - Bookings for logged-in organizer's events
router.get('/bookings', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const result = await pool.query(
      `SELECT
         r.id AS "bookingId",
         r.event_id AS "eventId",
         e.title AS "eventTitle",
         r.attendee_name AS "attendeeName",
         r.attendee_email AS "attendeeEmail",
         r.phone,
         r.quantity,
         r.total_price AS "totalPrice",
         e.price AS "ticketPrice",
         COALESCE(r.payment_status, 'Completed') AS "paymentStatus",
         COALESCE(r.payment_method, 'Standard') AS "paymentMethod",
         r.transaction_id AS "transactionId",
         r.payment_date AS "paymentDate",
         r.created_at AS "bookingDate"
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE e.created_by = $1
       ORDER BY r.created_at DESC`,
      [userId]
    );
    res.json({ bookings: result.rows });
  } catch (error) {
    console.error('Error fetching organizer bookings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/organizers/dashboard - Combined events + bookings for organizer dashboard & reports
router.get('/dashboard', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    const eventsRes = await pool.query(
      `SELECT
         id,
         title,
         category,
         event_date AS "eventDate",
         event_date,
         start_time AS "startTime",
         end_time AS "endTime",
         location,
         price,
         COALESCE(total_tickets, 100) AS "totalTickets",
         COALESCE(status, 'Published') AS status,
         description,
         created_at
       FROM events
       WHERE created_by = $1
       ORDER BY id DESC`,
      [userId]
    );

    const bookingsRes = await pool.query(
      `SELECT
         r.id AS "bookingId",
         r.event_id AS "eventId",
         e.title AS "eventTitle",
         r.attendee_name AS "attendeeName",
         r.attendee_email AS "attendeeEmail",
         r.phone,
         r.quantity,
         r.total_price AS "totalPrice",
         e.price AS "ticketPrice",
         COALESCE(r.payment_status, 'Completed') AS "paymentStatus",
         COALESCE(r.payment_method, 'Standard') AS "paymentMethod",
         r.transaction_id AS "transactionId",
         r.payment_date AS "paymentDate",
         r.created_at AS "bookingDate"
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE e.created_by = $1
       ORDER BY r.created_at DESC`,
      [userId]
    );

    res.json({
      events: eventsRes.rows,
      bookings: bookingsRes.rows,
    });
  } catch (error) {
    console.error('Error loading organizer dashboard:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
