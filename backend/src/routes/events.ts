import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

function getOptionalUserId(req: Request): number | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'super_secret_eventify_jwt_key_2026';
  try {
    const decoded = jwt.verify(token, secret) as { userId: number };
    return decoded.userId || null;
  } catch {
    return null;
  }
}

// GET /api/events
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, location, category, price, sort, featured, createdBy } = req.query;

    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (search && typeof search === 'string') {
      conditions.push(`LOWER(title) LIKE $${paramIndex}`);
      params.push(`%${search.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (location && typeof location === 'string') {
      conditions.push(`LOWER(location) LIKE $${paramIndex}`);
      params.push(`%${location.trim().toLowerCase()}%`);
      paramIndex++;
    }

    if (category && typeof category === 'string' && category.toLowerCase() !== 'all') {
      conditions.push(`LOWER(category) = $${paramIndex}`);
      params.push(category.trim().toLowerCase());
      paramIndex++;
    }

    if (price === 'free') {
      conditions.push(`price = 0`);
    } else if (price === 'paid') {
      conditions.push(`price > 0`);
    }

    if (featured === 'true') {
      conditions.push(`is_featured = true`);
    }

    if (createdBy && !Number.isNaN(Number(createdBy))) {
      conditions.push(`created_by = $${paramIndex}`);
      params.push(Number(createdBy));
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let orderByClause = 'ORDER BY id ASC';
    if (sort === 'price-low') {
      orderByClause = 'ORDER BY price ASC';
    } else if (sort === 'price-high') {
      orderByClause = 'ORDER BY price DESC';
    } else if (sort === 'name') {
      orderByClause = 'ORDER BY title ASC';
    } else if (sort === 'newest') {
      orderByClause = 'ORDER BY id DESC';
    }

    const sql = `SELECT * FROM events ${whereClause} ${orderByClause}`;
    const result = await query(sql, params);

    res.json({
      count: result.rows.length,
      events: result.rows
    });
  } catch (err: any) {
    console.error('Error fetching events:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/events/my-events (Authenticated organizer or admin)
router.get('/my-events', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const result = await query(
      'SELECT * FROM events WHERE created_by = $1 ORDER BY id DESC',
      [userId]
    );
    res.json({ count: result.rows.length, events: result.rows });
  } catch (err: any) {
    console.error('Error fetching organizer events:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/events/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await query('SELECT * FROM events WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/events
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      title,
      category,
      event_date,
      eventDate,
      start_time,
      startTime,
      end_time,
      endTime,
      location,
      price,
      total_tickets,
      totalTickets,
      status,
      is_featured,
      description,
      created_by
    } = req.body;

    const finalDate = event_date || eventDate;
    if (!title || !finalDate || !location) {
      res.status(400).json({ error: 'title, event_date, and location are required' });
      return;
    }

    const eventCategory = (category || 'general').toLowerCase();
    const numericPrice = Number(price) || 0;
    const ticketCount = Number(total_tickets ?? totalTickets) || 100;
    const featuredFlag = Boolean(is_featured);
    const ownerId = getOptionalUserId(req) ?? (created_by ? Number(created_by) : null);

    const insertResult = await query(
      `INSERT INTO events (
         title, category, event_date, start_time, end_time,
         location, price, total_tickets, status, is_featured, description, created_by
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        String(title).trim(),
        eventCategory,
        String(finalDate).trim(),
        start_time ?? startTime ?? null,
        end_time ?? endTime ?? null,
        String(location).trim(),
        numericPrice,
        ticketCount,
        status || 'Published',
        featuredFlag,
        description || '',
        ownerId
      ]
    );

    res.status(201).json({
      message: 'Event created successfully',
      event: insertResult.rows[0]
    });
  } catch (err: any) {
    console.error('Error creating event:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/events/:id
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const {
      title,
      category,
      event_date,
      eventDate,
      start_time,
      startTime,
      end_time,
      endTime,
      location,
      price,
      total_tickets,
      totalTickets,
      status,
      is_featured,
      description
    } = req.body;

    const eventCheck = await query('SELECT * FROM events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    const current = eventCheck.rows[0];
    const updatedTitle = title !== undefined ? String(title).trim() : current.title;
    const updatedCategory = category !== undefined ? String(category).toLowerCase() : current.category;
    const updatedDate = (event_date ?? eventDate) !== undefined ? (event_date ?? eventDate) : current.event_date;
    const updatedStartTime = (start_time ?? startTime) !== undefined ? (start_time ?? startTime) : current.start_time;
    const updatedEndTime = (end_time ?? endTime) !== undefined ? (end_time ?? endTime) : current.end_time;
    const updatedLocation = location !== undefined ? String(location).trim() : current.location;
    const updatedPrice = price !== undefined ? Number(price) : current.price;
    const updatedTotalTickets = (total_tickets ?? totalTickets) !== undefined ? Number(total_tickets ?? totalTickets) : current.total_tickets;
    const updatedStatus = status !== undefined ? status : current.status;
    const updatedFeatured = is_featured !== undefined ? Boolean(is_featured) : current.is_featured;
    const updatedDescription = description !== undefined ? description : current.description;

    const updateResult = await query(
      `UPDATE events
       SET title = $1, category = $2, event_date = $3, start_time = $4, end_time = $5,
           location = $6, price = $7, total_tickets = $8, status = $9, is_featured = $10, description = $11
       WHERE id = $12
       RETURNING *`,
      [
        updatedTitle,
        updatedCategory,
        updatedDate,
        updatedStartTime,
        updatedEndTime,
        updatedLocation,
        updatedPrice,
        updatedTotalTickets,
        updatedStatus,
        updatedFeatured,
        updatedDescription,
        id
      ]
    );

    res.json({
      message: 'Event updated successfully',
      event: updateResult.rows[0]
    });
  } catch (err: any) {
    console.error('Error updating event:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/events/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deleteResult = await query('DELETE FROM events WHERE id = $1 RETURNING id, title', [id]);

    if (deleteResult.rows.length === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    res.json({
      message: `Event '${deleteResult.rows[0].title}' deleted successfully`,
      eventId: deleteResult.rows[0].id
    });
  } catch (err: any) {
    console.error('Error deleting event:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/events/:id/register
router.post('/:id/register', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { attendee_name, attendee_email } = req.body;

    if (!attendee_name || !attendee_email) {
      res.status(400).json({ error: 'attendee_name and attendee_email are required' });
      return;
    }

    const eventCheck = await query('SELECT title FROM events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    const insertResult = await query(
      `INSERT INTO registrations (event_id, user_id, attendee_name, attendee_email)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id, req.user?.userId || null, attendee_name, attendee_email]
    );

    res.status(201).json({
      message: `Successfully registered for ${eventCheck.rows[0].title}`,
      registration: insertResult.rows[0]
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
