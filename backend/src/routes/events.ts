import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

const isAdmin = (req: AuthRequest): boolean =>
  String(req.user?.role || '').toLowerCase() === 'admin';

const isOrganizer = (req: AuthRequest): boolean =>
  String(req.user?.role || '').toLowerCase() === 'organizer';

const canCreateEvents = (req: AuthRequest): boolean =>
  isAdmin(req) || isOrganizer(req);

const getCategory = async (category: string) => {
  const result = await query(
    `SELECT name FROM categories WHERE LOWER(name) = LOWER($1) LIMIT 1`,
    [category.trim()]
  );

  return result.rows[0]?.name as string | undefined;
};

// GET /api/events - Public list of published events
router.get('/', async (req, res: Response): Promise<void> => {
  try {
    const conditions: string[] = [`LOWER(status) = 'published'`];
    const values: any[] = [];

    const addFilter = (condition: string, value: any) => {
      values.push(value);
      conditions.push(condition.replace('?', `$${values.length}`));
    };

    if (req.query.search) {
      addFilter(
        `(LOWER(title) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?))`,
        `%${String(req.query.search)}%`
      );

      // Add the second search parameter
      values.push(`%${String(req.query.search)}%`);
      conditions[conditions.length - 1] =
        `(LOWER(title) LIKE $${values.length - 1} OR LOWER(description) LIKE $${values.length})`;
    }

    if (req.query.location) {
      addFilter('LOWER(location) LIKE LOWER(?)', `%${String(req.query.location)}%`);
    }

    if (req.query.category && String(req.query.category).toLowerCase() !== 'all') {
      addFilter('LOWER(category) = LOWER(?)', String(req.query.category));
    }

    if (req.query.price === 'free') {
      conditions.push('price = 0');
    } else if (req.query.price === 'paid') {
      conditions.push('price > 0');
    }

    if (req.query.featured === 'true') {
      conditions.push('is_featured = true');
    }

    let orderBy = 'created_at DESC';

    if (req.query.sort === 'date') {
      orderBy = 'event_date ASC';
    } else if (req.query.sort === 'price-low') {
      orderBy = 'price ASC';
    } else if (req.query.sort === 'price-high') {
      orderBy = 'price DESC';
    }

    const result = await query(
      `SELECT * FROM events
       WHERE ${conditions.join(' AND ')}
       ORDER BY ${orderBy}`,
      values
    );

    res.json({
      success: true,
      events: result.rows
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// GET /api/events/my-events - Organizer's own events
router.get(
  '/my-events',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!canCreateEvents(req)) {
        res.status(403).json({ error: 'Only organizers and admins can access this route' });
        return;
      }

      const result = await query(
        `SELECT * FROM events
         WHERE created_by = $1
         ORDER BY created_at DESC`,
        [req.user!.userId]
      );

      res.json({
        success: true,
        events: result.rows
      });
    } catch (error) {
      console.error('Get my events error:', error);
      res.status(500).json({ error: 'Failed to fetch your events' });
    }
  }
);

// GET /api/events/manage/all - Admin event management list
router.get(
  '/manage/all',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!isAdmin(req)) {
        res.status(403).json({ error: 'Admin access required' });
        return;
      }

      const result = await query(
        'SELECT * FROM events ORDER BY created_at DESC'
      );

      res.json({
        success: true,
        events: result.rows
      });
    } catch (error) {
      console.error('Get all events error:', error);
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  }
);

// POST /api/events - Admin or Organizer creates an event
router.post(
  '/',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!canCreateEvents(req)) {
        res.status(403).json({
          error: 'Only admins and organizers can create events'
        });
        return;
      }

      const {
        title,
        category,
        event_date,
        eventDate,
        start_time,
        end_time,
        location,
        price,
        total_tickets,
        status,
        is_featured,
        description
      } = req.body;

      const finalDate = event_date || eventDate;

      if (
        !title?.trim() ||
        !category?.trim() ||
        !finalDate ||
        !location?.trim()
      ) {
        res.status(400).json({
          error: 'Title, category, date and location are required'
        });
        return;
      }

      const numericPrice = Number(price ?? 0);
      const ticketCount = Number(total_tickets ?? 100);

      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        res.status(400).json({ error: 'Enter a valid ticket price' });
        return;
      }

      if (!Number.isInteger(ticketCount) || ticketCount < 1) {
        res.status(400).json({ error: 'Total tickets must be at least 1' });
        return;
      }

      const categoryName = await getCategory(category);

      if (!categoryName) {
        res.status(400).json({
          error: 'Invalid category. Please select an existing category.'
        });
        return;
      }

      const finalStatus =
        String(status || 'Published').toLowerCase() === 'draft'
          ? 'Draft'
          : 'Published';

      const result = await query(
        `INSERT INTO events
          (
            title,
            category,
            event_date,
            start_time,
            end_time,
            location,
            price,
            total_tickets,
            status,
            is_featured,
            description,
            created_by
          )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING *`,
        [
          title.trim(),
          categoryName.toLowerCase(),
          String(finalDate).trim(),
          start_time || null,
          end_time || null,
          location.trim(),
          numericPrice,
          ticketCount,
          finalStatus,
          Boolean(is_featured),
          description?.trim() || '',
          req.user!.userId
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Event created successfully',
        event: result.rows[0]
      });
    } catch (error) {
      console.error('Create event error:', error);
      res.status(500).json({ error: 'Failed to create event' });
    }
  }
);
// GET /api/events/:eventId/sessions - Public session schedule
router.get(
  '/:eventId/sessions',
  async (req, res: Response): Promise<void> => {
    try {
      const eventResult = await query(
        `SELECT id FROM events
         WHERE id = $1 AND LOWER(status) = 'published'`,
        [req.params.eventId]
      );

      if (eventResult.rows.length === 0) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const result = await query(
        `SELECT * FROM event_sessions
         WHERE event_id = $1
         ORDER BY session_date ASC, start_time ASC`,
        [req.params.eventId]
      );

      res.json({
        success: true,
        sessions: result.rows
      });
    } catch (error) {
      console.error('Get sessions error:', error);
      res.status(500).json({ error: 'Failed to fetch event sessions' });
    }
  }
);

// POST /api/events/:eventId/sessions - Add a session
router.post(
  '/:eventId/sessions',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!canCreateEvents(req)) {
        res.status(403).json({ error: 'Only organizers and admins can add sessions' });
        return;
      }

      const eventResult = await query(
        'SELECT * FROM events WHERE id = $1',
        [req.params.eventId]
      );

      if (eventResult.rows.length === 0) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const event = eventResult.rows[0];

      if (!isAdmin(req) && Number(event.created_by) !== req.user!.userId) {
        res.status(403).json({ error: 'You can only manage your own event sessions' });
        return;
      }

      const {
        title,
        description,
        session_date,
        start_time,
        end_time,
        speaker_name,
        speaker_details,
        speaker_designation
      } = req.body;

      if (
        !title?.trim() ||
        !session_date ||
        !start_time ||
        !end_time
      ) {
        res.status(400).json({
          error: 'Session title, date, start time and end time are required'
        });
        return;
      }

      if (end_time <= start_time) {
        res.status(400).json({
          error: 'Session end time must be later than start time'
        });
        return;
      }

      const result = await query(
        `INSERT INTO event_sessions
          (
            event_id,
            title,
            description,
            session_date,
            start_time,
            end_time,
            speaker_name,
            speaker_details,
            speaker_designation
          )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          req.params.eventId,
          title.trim(),
          description?.trim() || '',
          session_date,
          start_time,
          end_time,
          speaker_name?.trim() || '',
          speaker_details?.trim() || '',
          speaker_designation?.trim() || ''
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Session added successfully',
        session: result.rows[0]
      });
    } catch (error) {
      console.error('Add session error:', error);
      res.status(500).json({ error: 'Failed to add event session' });
    }
  }
);

// PUT /api/events/:eventId/sessions/:sessionId - Update a session
router.put(
  '/:eventId/sessions/:sessionId',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!canCreateEvents(req)) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }

      const eventResult = await query(
        'SELECT * FROM events WHERE id = $1',
        [req.params.eventId]
      );

      if (eventResult.rows.length === 0) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const event = eventResult.rows[0];

      if (!isAdmin(req) && Number(event.created_by) !== req.user!.userId) {
        res.status(403).json({ error: 'You can only manage your own event sessions' });
        return;
      }

      const existing = await query(
        `SELECT * FROM event_sessions
         WHERE id = $1 AND event_id = $2`,
        [req.params.sessionId, req.params.eventId]
      );

      if (existing.rows.length === 0) {
        res.status(404).json({ error: 'Session not found' });
        return;
      }

      const session = existing.rows[0];

      const {
        title,
        description,
        session_date,
        start_time,
        end_time,
        speaker_name,
        speaker_details,
        speaker_designation
      } = req.body;

      const finalStartTime = start_time ?? session.start_time;
      const finalEndTime = end_time ?? session.end_time;

      if (finalEndTime <= finalStartTime) {
        res.status(400).json({
          error: 'Session end time must be later than start time'
        });
        return;
      }

      const result = await query(
        `UPDATE event_sessions
         SET title = $1,
             description = $2,
             session_date = $3,
             start_time = $4,
             end_time = $5,
             speaker_name = $6,
             speaker_details = $7,
             speaker_designation = $8
         WHERE id = $9 AND event_id = $10
         RETURNING *`,
        [
          title !== undefined ? String(title).trim() : session.title,
          description !== undefined ? String(description).trim() : session.description,
          session_date ?? session.session_date,
          finalStartTime,
          finalEndTime,
          speaker_name !== undefined ? String(speaker_name).trim() : session.speaker_name,
          speaker_details !== undefined ? String(speaker_details).trim() : session.speaker_details,
          speaker_designation !== undefined
            ? String(speaker_designation).trim()
            : session.speaker_designation || '',
          req.params.sessionId,
          req.params.eventId
        ]
      );

      res.json({
        success: true,
        message: 'Session updated successfully',
        session: result.rows[0]
      });
    } catch (error) {
      console.error('Update session error:', error);
      res.status(500).json({ error: 'Failed to update session' });
    }
  }
);
// DELETE /api/events/:eventId/sessions/:sessionId - Delete a session
router.delete(
  '/:eventId/sessions/:sessionId',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!canCreateEvents(req)) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }

      const eventResult = await query(
        'SELECT * FROM events WHERE id = $1',
        [req.params.eventId]
      );

      if (eventResult.rows.length === 0) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const event = eventResult.rows[0];

      if (!isAdmin(req) && Number(event.created_by) !== req.user!.userId) {
        res.status(403).json({ error: 'You can only manage your own event sessions' });
        return;
      }

      const result = await query(
        `DELETE FROM event_sessions
         WHERE id = $1 AND event_id = $2
         RETURNING id`,
        [req.params.sessionId, req.params.eventId]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Session not found' });
        return;
      }

      res.json({
        success: true,
        message: 'Session deleted successfully'
      });
    } catch (error) {
      console.error('Delete session error:', error);
      res.status(500).json({ error: 'Failed to delete session' });
    }
  }
);
// GET /api/events/:id - Get a published event
router.get('/:id', async (req, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT * FROM events
       WHERE id = $1 AND LOWER(status) = 'published'`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    res.json({
      success: true,
      event: result.rows[0]
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// PUT /api/events/:id - Admin or event owner updates an event
router.put(
  '/:id',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!canCreateEvents(req)) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }

      const existing = await query(
        'SELECT * FROM events WHERE id = $1',
        [req.params.id]
      );

      if (existing.rows.length === 0) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const event = existing.rows[0];

      if (!isAdmin(req) && Number(event.created_by) !== req.user!.userId) {
        res.status(403).json({
          error: 'You can only update events created by you'
        });
        return;
      }

      const {
        title,
        category,
        event_date,
        eventDate,
        start_time,
        end_time,
        location,
        price,
        total_tickets,
        status,
        is_featured,
        description
      } = req.body;

      let categoryValue = event.category;

      if (category !== undefined) {
        const categoryName = await getCategory(String(category));

        if (!categoryName) {
          res.status(400).json({ error: 'Invalid event category' });
          return;
        }

        categoryValue = categoryName.toLowerCase();
      }

      const numericPrice =
        price !== undefined ? Number(price) : Number(event.price);

      const ticketCount =
        total_tickets !== undefined
          ? Number(total_tickets)
          : Number(event.total_tickets);

      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        res.status(400).json({ error: 'Enter a valid ticket price' });
        return;
      }

      if (!Number.isInteger(ticketCount) || ticketCount < 1) {
        res.status(400).json({ error: 'Total tickets must be at least 1' });
        return;
      }

      const finalStatus =
        status === undefined
          ? event.status
          : String(status).toLowerCase() === 'draft'
            ? 'Draft'
            : 'Published';

      const result = await query(
        `UPDATE events
         SET title = $1,
             category = $2,
             event_date = $3,
             start_time = $4,
             end_time = $5,
             location = $6,
             price = $7,
             total_tickets = $8,
             status = $9,
             is_featured = $10,
             description = $11
         WHERE id = $12
         RETURNING *`,
        [
          title !== undefined ? String(title).trim() : event.title,
          categoryValue,
          event_date || eventDate || event.event_date,
          start_time !== undefined ? start_time : event.start_time,
          end_time !== undefined ? end_time : event.end_time,
          location !== undefined ? String(location).trim() : event.location,
          numericPrice,
          ticketCount,
          finalStatus,
          is_featured !== undefined ? Boolean(is_featured) : event.is_featured,
          description !== undefined ? description : event.description,
          req.params.id
        ]
      );
      // Notify users who registered for this event
      try {
        await query(
          `INSERT INTO notifications
           (user_id, event_id, title, message, type)
           SELECT DISTINCT
             user_id,
             event_id,
             $2,
             $3,
             $4
           FROM registrations
           WHERE event_id = $1`,
          [
            req.params.id,
            'Event Updated',
            `The event "${result.rows[0].title}" has been updated. Please check the latest event details.`,
            'event_update'
          ]
        );
      } catch (notificationError) {
        console.error('Event update notification error:', notificationError);
      }

      res.json({
        success: true,
        message: 'Event updated successfully',
        event: result.rows[0]
      });
    } catch (error) {
      console.error('Update event error:', error);
      res.status(500).json({ error: 'Failed to update event' });
    }
  }
);

// DELETE /api/events/:id - Admin or event owner deletes an event
router.delete(
  '/:id',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!canCreateEvents(req)) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }

      const existing = await query(
        'SELECT * FROM events WHERE id = $1',
        [req.params.id]
      );

      if (existing.rows.length === 0) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      const event = existing.rows[0];

      if (!isAdmin(req) && Number(event.created_by) !== req.user!.userId) {
        res.status(403).json({
          error: 'You can only delete events created by you'
        });
        return;
      }

      await query(
        'DELETE FROM events WHERE id = $1',
        [req.params.id]
      );

      res.json({
        success: true,
        message: 'Event deleted successfully'
      });
    } catch (error) {
      console.error('Delete event error:', error);
      res.status(500).json({
        error: 'Failed to delete event. It may have existing bookings.'
      });
    }
  }
);

export default router;