import { Router, Request, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/registrations - Create booking
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { event_id, attendee_name, attendee_email, phone, quantity, total_price, user_id } = req.body;

    if (!event_id || !attendee_name || !attendee_email) {
      res.status(400).json({ error: 'event_id, attendee_name, and attendee_email are required' });
      return;
    }

    const eventCheck = await query('SELECT * FROM events WHERE id = $1', [event_id]);
    if (eventCheck.rows.length === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    const event = eventCheck.rows[0];
    const ticketQuantity = Number(quantity) || 1;
    const finalPrice = total_price !== undefined ? Number(total_price) : Number(event.price) * ticketQuantity;

    const result = await query(
      `INSERT INTO registrations (event_id, user_id, attendee_name, attendee_email, phone, quantity, total_price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [event_id, user_id || null, attendee_name.trim(), attendee_email.trim().toLowerCase(), phone || null, ticketQuantity, finalPrice]
    );

    res.status(201).json({
      message: 'Booking confirmed successfully',
      booking: {
        ...result.rows[0],
        eventTitle: event.title,
        eventDate: event.event_date,
        eventLocation: event.location,
        ticketPrice: Number(event.price),
      }
    });
  } catch (err: any) {
    console.error('Booking error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/registrations/my-bookings - Fetch bookings for user (via query email or auth token)
router.get('/my-bookings', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, userId } = req.query;

    let sql = `
      SELECT r.id as "bookingId", r.event_id as "eventId", r.attendee_name as "attendeeName",
             r.attendee_email as "attendeeEmail", r.phone, r.quantity, r.total_price as "totalPrice",
             r.created_at as "bookingDate",
             e.title as "eventTitle", e.event_date as "eventDate", e.location as "eventLocation",
             e.price as "ticketPrice", e.category
      FROM registrations r
      JOIN events e ON r.event_id = e.id
    `;
    const params: any[] = [];

    if (email && typeof email === 'string') {
      sql += ` WHERE LOWER(r.attendee_email) = $1 ORDER BY r.created_at DESC`;
      params.push(email.trim().toLowerCase());
    } else if (userId) {
      sql += ` WHERE r.user_id = $1 ORDER BY r.created_at DESC`;
      params.push(Number(userId));
    } else {
      sql += ` ORDER BY r.created_at DESC LIMIT 50`;
    }

    const result = await query(sql, params);

    res.json({
      count: result.rows.length,
      bookings: result.rows
    });
  } catch (err: any) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/registrations/:id - Cancel a booking
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const deleteResult = await query('DELETE FROM registrations WHERE id = $1 RETURNING id', [id]);

    if (deleteResult.rows.length === 0) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    res.json({ message: 'Booking cancelled successfully', bookingId: id });
  } catch (err: any) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
