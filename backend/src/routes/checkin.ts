import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/checkin/verify
router.post('/verify', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const { id, ref, bookingId: bodyBookingId, event, eventTitle, email, attendee, attendeeEmail } = req.body;

    const rawId = id ?? ref ?? bodyBookingId;
    const bookingId = Number(String(rawId ?? '').replace(/^#/, '').trim());
    const resolvedEvent = String(event ?? eventTitle ?? '').trim();
    const resolvedEmail = String(email ?? attendee ?? attendeeEmail ?? '').trim();

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      res.status(400).json({
        success: false,
        error: 'Invalid QR code. Valid booking ID is required.'
      });
      return;
    }

    // If QR payload includes event & email, match all three; if manual booking ID lookup, match by id.
    let bookingResult;
    if (resolvedEvent && resolvedEmail) {
      bookingResult = await query(
        `SELECT
           r.id,
           r.event_id,
           r.attendee_name,
           r.attendee_email,
           r.payment_status,
           r.checked_in,
           r.checked_in_at,
           e.title AS event_title,
           e.created_by
         FROM registrations r
         JOIN events e ON e.id = r.event_id
         WHERE r.id = $1
           AND TRIM(LOWER(r.attendee_email)) = TRIM(LOWER($2))
           AND TRIM(LOWER(e.title)) = TRIM(LOWER($3))`,
        [bookingId, resolvedEmail, resolvedEvent]
      );
    } else if (resolvedEvent || resolvedEmail) {
      res.status(400).json({
        success: false,
        error: 'Invalid QR code. Required booking details are missing.'
      });
      return;
    } else {
      bookingResult = await query(
        `SELECT
           r.id,
           r.event_id,
           r.attendee_name,
           r.attendee_email,
           r.payment_status,
           r.checked_in,
           r.checked_in_at,
           e.title AS event_title,
           e.created_by
         FROM registrations r
         JOIN events e ON e.id = r.event_id
         WHERE r.id = $1`,
        [bookingId]
      );
    }

    if (bookingResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        error: 'Ticket not found or QR details do not match.'
      });
      return;
    }

    const booking = bookingResult.rows[0];

    // Check admin/organizer role and event ownership.
    const role = String(authUser.role || '').toLowerCase();

    if (
      role !== 'admin' &&
      (role !== 'organizer' || Number(booking.created_by) !== Number(authUser.userId))
    ) {
      res.status(403).json({
        success: false,
        error: 'You are not authorized to check in attendees for this event.'
      });
      return;
    }

    // Only successfully paid or free tickets are valid.
    const paymentStatus = String(booking.payment_status || '').toLowerCase();

    if (!['completed', 'successful', 'paid'].includes(paymentStatus)) {
      res.status(400).json({
        success: false,
        error: 'Payment is not completed. This ticket cannot be checked in.'
      });
      return;
    }

    if (booking.checked_in) {
      res.status(409).json({
        success: false,
        alreadyCheckedIn: true,
        error: 'This ticket has already been checked in.',
        checkedInAt: booking.checked_in_at,
        attendee: booking.attendee_name,
        email: booking.attendee_email,
        event: booking.event_title
      });
      return;
    }

    // Atomic update prevents two simultaneous scans from checking in twice.
    const updateResult = await query(
      `UPDATE registrations
       SET checked_in = TRUE,
           checked_in_at = CURRENT_TIMESTAMP
       WHERE id = $1
         AND COALESCE(checked_in, FALSE) = FALSE
       RETURNING checked_in, checked_in_at`,
      [bookingId]
    );

    if (updateResult.rows.length === 0) {
      res.status(409).json({
        success: false,
        alreadyCheckedIn: true,
        error: 'This ticket has already been checked in.'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Attendee checked in successfully!',
      attendee: booking.attendee_name,
      email: booking.attendee_email,
      event: booking.event_title,
      checkedInAt: updateResult.rows[0].checked_in_at
    });
  } catch (error) {
    console.error('QR check-in error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error during ticket verification.'
    });
  }
});

export default router;
