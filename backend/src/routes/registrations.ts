import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/registrations - Create booking (Authenticated users only)
router.post('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { event_id, attendee_name, attendee_email, phone, quantity, total_price } = req.body;
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ error: 'Please log in to book tickets.' });
      return;
    }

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
    const isFree = finalPrice === 0;
    const paymentStatus = isFree ? 'Completed' : 'Pending';
    const paymentMethod = isFree ? 'Free' : null;
    const transactionId = isFree ? `FREE-${Date.now().toString().slice(-8)}` : null;
    const paymentDate = isFree ? new Date() : null;

    const result = await query(
      `INSERT INTO registrations (
         event_id, user_id, attendee_name, attendee_email, phone, quantity, total_price,
         payment_status, payment_method, transaction_id, payment_date
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        event_id,
        authUser.userId,
        attendee_name.trim(),
        attendee_email.trim().toLowerCase(),
        phone || null,
        ticketQuantity,
        finalPrice,
        paymentStatus,
        paymentMethod,
        transactionId,
        paymentDate,
      ]
    );

    const row = result.rows[0];

    res.status(201).json({
      message: 'Booking created successfully',
      booking: {
        ...row,
        eventTitle: event.title,
        eventDate: event.event_date,
        eventLocation: event.location,
        ticketPrice: Number(event.price),
        paymentStatus: row.payment_status,
        paymentMethod: row.payment_method,
        transactionId: row.transaction_id,
        paymentDate: row.payment_date,
      }
    });
  } catch (err: any) {
    console.error('Booking error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/registrations/:id/pay - Complete payment for booking (Authenticated owner only)
router.patch('/:id/pay', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { paymentMethod, transactionId } = req.body;
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const method = String(paymentMethod || 'UPI').toUpperCase();
    const txnId = String(transactionId || `TXN-${Date.now().toString().slice(-8)}`);
    const paymentStatus = method === 'VENUE' ? 'Pending' : 'Completed';

    const updateRes = await query(
      `UPDATE registrations
       SET payment_status = $1,
           payment_method = $2,
           transaction_id = $3,
           payment_date = CURRENT_TIMESTAMP
       WHERE id = $4 AND (user_id = $5 OR LOWER(attendee_email) = LOWER($6))
       RETURNING *`,
      [paymentStatus, method, txnId, id, authUser.userId, authUser.email]
    );

    if (updateRes.rows.length === 0) {
      res.status(404).json({ error: 'Booking not found or access denied.' });
      return;
    }

    const row = updateRes.rows[0];
    const eventRes = await query('SELECT title, event_date, location, price FROM events WHERE id = $1', [row.event_id]);
    const event = eventRes.rows[0];

    res.json({
      message: 'Payment recorded successfully',
      booking: {
        bookingId: row.id,
        eventId: row.event_id,
        eventTitle: event?.title || 'Event',
        eventDate: event?.event_date || '',
        eventLocation: event?.location || '',
        ticketPrice: Number(event?.price || 0),
        quantity: row.quantity,
        totalPrice: Number(row.total_price),
        attendeeName: row.attendee_name,
        attendeeEmail: row.attendee_email,
        attendeePhone: row.phone,
        paymentStatus: row.payment_status,
        paymentMethod: row.payment_method,
        transactionId: row.transaction_id,
        paymentDate: row.payment_date,
        bookingDate: row.created_at,
      }
    });
  } catch (err: any) {
    console.error('Payment update error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/registrations/my-bookings - Fetch bookings strictly for logged-in user
router.get('/my-bookings', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authUser = req.user;
    if (!authUser) {
      res.status(401).json({ error: 'Please log in to view your bookings.' });
      return;
    }

    const result = await query(
      `SELECT r.id as "bookingId", r.event_id as "eventId", r.attendee_name as "attendeeName",
              r.attendee_email as "attendeeEmail", r.phone, r.quantity, r.total_price as "totalPrice",
              COALESCE(r.payment_status, 'Completed') as "paymentStatus",
              COALESCE(r.payment_method, 'Standard') as "paymentMethod",
              r.transaction_id as "transactionId",
              r.payment_date as "paymentDate",
              r.created_at as "bookingDate",
              e.title as "eventTitle", e.event_date as "eventDate", e.location as "eventLocation",
              e.price as "ticketPrice", e.category
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE r.user_id = $1 OR LOWER(r.attendee_email) = LOWER($2)
       ORDER BY r.created_at DESC`,
      [authUser.userId, authUser.email]
    );

    res.json({
      count: result.rows.length,
      bookings: result.rows
    });
  } catch (err: any) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/registrations/:id - Cancel a booking (Authenticated owner only)
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const deleteResult = await query(
      `DELETE FROM registrations
       WHERE id = $1 AND (user_id = $2 OR LOWER(attendee_email) = LOWER($3))
       RETURNING id`,
      [id, authUser.userId, authUser.email]
    );

    if (deleteResult.rows.length === 0) {
      res.status(404).json({ error: 'Booking not found or access denied.' });
      return;
    }

    res.json({ message: 'Booking cancelled successfully', bookingId: id });
  } catch (err: any) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
