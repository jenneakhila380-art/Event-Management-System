import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/registrations - Create booking
router.post('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      event_id,
      attendee_name,
      attendee_email,
      phone,
      quantity
    } = req.body;

    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ error: 'Please log in to book tickets.' });
      return;
    }

    if (!event_id || !attendee_name || !attendee_email) {
      res.status(400).json({
        error: 'event_id, attendee_name, and attendee_email are required'
      });
      return;
    }

    const eventCheck = await query(
      'SELECT * FROM events WHERE id = $1',
      [event_id]
    );

    if (eventCheck.rows.length === 0) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    const event = eventCheck.rows[0];

    const ticketQuantity = Number(quantity ?? 1);
    const unitPrice = Number(event.price);

    if (!Number.isInteger(ticketQuantity) || ticketQuantity < 1) {
      res.status(400).json({ error: 'Invalid ticket quantity.' });
      return;
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      res.status(400).json({ error: 'Invalid event price.' });
      return;
    }

    const finalPrice = unitPrice * ticketQuantity;
    const isFree = finalPrice === 0;

    // Atomically reserve tickets from event capacity
    const seatUpdate = await query(
      `UPDATE events
       SET total_tickets = COALESCE(total_tickets, 100) - $1
       WHERE id = $2 AND COALESCE(total_tickets, 100) >= $1
       RETURNING total_tickets`,
      [ticketQuantity, event_id]
    );

    if (seatUpdate.rows.length === 0) {
      const remaining = Number(event.total_tickets ?? 0);
      res.status(409).json({
        error:
          remaining <= 0
            ? 'Sorry, this event is sold out.'
            : `Only ${remaining} ticket(s) remaining for this event.`,
      });
      return;
    }

    const paymentStatus = isFree ? 'Completed' : 'Pending';
    const paymentMethod = isFree ? 'Free' : null;
    const transactionId = isFree
      ? `FREE-${Date.now().toString().slice(-8)}`
      : null;
    const paymentDate = isFree ? new Date() : null;

    const result = await query(
      `INSERT INTO registrations (
         event_id,
         user_id,
         attendee_name,
         attendee_email,
         phone,
         quantity,
         total_price,
         payment_status,
         payment_method,
         transaction_id,
         payment_date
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
        paymentDate
      ]
    );

    const row = result.rows[0];

    // Create booking notification
    await query(
      `INSERT INTO notifications
       (user_id, event_id, title, message, type)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        authUser.userId,
        event_id,
        'Booking Confirmed',
        `Your booking for ${event.title} has been created successfully. Payment status: ${paymentStatus}.`,
        'booking'
      ]
    );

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
        paymentDate: row.payment_date
      }
    });

  } catch (err: any) {
    console.error('Booking error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// GET /api/registrations/my-bookings
router.get(
  '/my-bookings',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const authUser = req.user;

      if (!authUser) {
        res.status(401).json({
          error: 'Please log in to view your bookings.'
        });
        return;
      }

      const result = await query(
        `SELECT
           r.id as "bookingId",
           r.event_id as "eventId",
           r.attendee_name as "attendeeName",
           r.attendee_email as "attendeeEmail",
           r.phone,
           r.quantity,
           r.total_price as "totalPrice",
           COALESCE(r.payment_status, 'Completed') as "paymentStatus",
           COALESCE(r.payment_method, 'Standard') as "paymentMethod",
           r.transaction_id as "transactionId",
           r.payment_date as "paymentDate",
           r.created_at as "bookingDate",
           r.cancellation_status as "cancellationStatus",
           r.cancellation_reason as "cancellationReason",
           r.cancellation_requested_at as "cancellationRequestedAt",
           r.cancelled_at as "cancelledAt",
           r.refund_status as "refundStatus",
           r.refund_amount as "refundAmount",
           r.refund_id as "refundId",
           r.refunded_at as "refundedAt",
           e.title as "eventTitle",
           e.event_date as "eventDate",
           e.location as "eventLocation",
           e.price as "ticketPrice",
           e.category
         FROM registrations r
         JOIN events e ON r.event_id = e.id
         WHERE r.user_id = $1
            OR LOWER(r.attendee_email) = LOWER($2)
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
  }
);


// DELETE /api/registrations/:id - Request booking cancellation
router.delete(
  '/:id',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const authUser = req.user;

      if (!authUser) {
        res.status(401).json({
          error: 'Authentication required.'
        });
        return;
      }

      const bookingResult = await query(
        `SELECT *
         FROM registrations
         WHERE id = $1
         AND (
           user_id = $2
           OR LOWER(attendee_email) = LOWER($3)
         )`,
        [id, authUser.userId, authUser.email]
      );

      if (bookingResult.rows.length === 0) {
        res.status(404).json({
          error: 'Booking not found or access denied.'
        });
        return;
      }

      const booking = bookingResult.rows[0];

      if (booking.cancellation_status !== 'Active') {
        res.status(400).json({
          error: 'This booking has already been cancelled or a cancellation has been requested.'
        });
        return;
      }

      if (booking.checked_in) {
        res.status(400).json({
          error: 'This booking cannot be cancelled because the ticket has already been checked in.'
        });
        return;
      }

      const isPaid =
        Number(booking.total_price) > 0 &&
        ['completed', 'paid', 'successful'].includes(
          String(booking.payment_status).toLowerCase()
        );

      const cancellationStatus = isPaid ? 'Requested' : 'Cancelled';
      const refundStatus = isPaid ? 'Pending' : 'Not Required';
      const refundAmount = isPaid
        ? Number(booking.total_price)
        : 0;

      // FIX: Use a separate boolean parameter for cancelled_at.
      // This avoids PostgreSQL parameter type conflict.
      const updateResult = await query(
        `UPDATE registrations
         SET cancellation_status = $1,
             cancellation_reason = $2,
             cancellation_requested_at = CURRENT_TIMESTAMP,
             cancelled_at = CASE
               WHEN $6::boolean THEN CURRENT_TIMESTAMP
               ELSE NULL
             END,
             refund_status = $3,
             refund_amount = $4
         WHERE id = $5
         RETURNING *`,
        [
          cancellationStatus,
          req.body?.reason || 'Cancellation requested by attendee',
          refundStatus,
          refundAmount,
          id,
          !isPaid
        ]
      );

      const updatedBooking = updateResult.rows[0];

      // Restore seats to event inventory when cancelled immediately
      if (!isPaid && booking.quantity) {
        await query(
          `UPDATE events
           SET total_tickets = COALESCE(total_tickets, 0) + $1
           WHERE id = $2`,
          [Number(booking.quantity), booking.event_id]
        );
      }

      // Create cancellation notification
      try {
        await query(
          `INSERT INTO notifications
           (user_id, event_id, title, message, type)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            authUser.userId,
            booking.event_id,
            isPaid
              ? 'Cancellation Request Received'
              : 'Booking Cancelled',
            isPaid
              ? 'Your cancellation request has been received. Your refund is pending review.'
              : 'Your free booking has been cancelled successfully.',
            'cancellation'
          ]
        );
      } catch (notificationError) {
        console.error(
          'Cancellation notification error:',
          notificationError
        );
      }

      res.json({
        message: isPaid
          ? 'Cancellation request submitted. Refund is pending review.'
          : 'Booking cancelled successfully.',
        booking: updatedBooking
      });

    } catch (err: any) {
      console.error('Cancel booking error:', err);
      res.status(500).json({
        error: 'Internal server error'
      });
    }
  }
);

export default router;