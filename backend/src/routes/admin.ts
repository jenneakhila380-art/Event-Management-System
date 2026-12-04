import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { authenticate, authorizeAdmin } from '../middleware/auth';
import Razorpay from 'razorpay';

const router = Router();

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are missing.');
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

// GET /api/admin/stats
router.get(
  '/stats',
  authenticate,
  authorizeAdmin,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const eventsCountRes = await pool.query(
        'SELECT COUNT(*) FROM events'
      );

      const bookingsCountRes = await pool.query(`
        SELECT
          COUNT(*) AS count,
          COALESCE(SUM(
            CASE
              WHEN COALESCE(payment_status, 'Completed') = 'Completed'
              THEN total_price
              ELSE 0
            END
          ), 0) AS total_revenue,
          COALESCE(SUM(quantity), 0) AS total_tickets
        FROM registrations
      `);

      const usersCountRes = await pool.query(
        'SELECT COUNT(*) FROM users'
      );

      const recentBookingsRes = await pool.query(`
        SELECT
          r.id,
          r.attendee_name,
          r.attendee_email,
          r.quantity,
          r.total_price,
          r.created_at,
          e.title AS event_title
        FROM registrations r
        JOIN events e ON r.event_id = e.id
        ORDER BY r.created_at DESC
        LIMIT 10
      `);

      const analyticsRes = await pool.query(`
        SELECT
          dates.day::date AS date,
          TO_CHAR(dates.day, 'Dy') AS label,
          COUNT(r.id)::int AS bookings,
          COALESCE(SUM(r.total_price), 0)::numeric AS revenue
        FROM generate_series(
          CURRENT_DATE - INTERVAL '6 days',
          CURRENT_DATE,
          INTERVAL '1 day'
        ) AS dates(day)
        LEFT JOIN registrations r
          ON DATE(r.created_at) = dates.day::date
        GROUP BY dates.day
        ORDER BY dates.day ASC
      `);

      res.json({
        totalEvents: parseInt(eventsCountRes.rows[0].count, 10),
        totalBookings: parseInt(bookingsCountRes.rows[0].count, 10),
        totalTicketsSold: parseInt(
          bookingsCountRes.rows[0].total_tickets,
          10
        ),
        totalRevenue: parseFloat(
          bookingsCountRes.rows[0].total_revenue
        ),
        totalUsers: parseInt(usersCountRes.rows[0].count, 10),
        recentBookings: recentBookingsRes.rows,
        analytics: analyticsRes.rows.map((item) => ({
          date: item.date,
          label: item.label.trim(),
          bookings: Number(item.bookings),
          revenue: Number(item.revenue)
        }))
      });

    } catch (error) {
      console.error('Admin stats error:', error);
      res.status(500).json({
        error: 'Internal server error'
      });
    }
  }
);


// GET /api/admin/users
router.get(
  '/users',
  authenticate,
  authorizeAdmin,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await pool.query(`
        SELECT id, name, email, role, created_at
        FROM users
        ORDER BY created_at DESC
      `);

      res.status(200).json({
        success: true,
        users: result.rows
      });

    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch users'
      });
    }
  }
);


// GET /api/admin/payments
router.get(
  '/payments',
  authenticate,
  authorizeAdmin,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const paymentsRes = await pool.query(`
        SELECT
          r.id AS "paymentId",
          r.id AS "bookingId",
          r.attendee_name,
          r.attendee_email,
          r.quantity,
          r.total_price,
          COALESCE(r.payment_date, r.created_at) AS "date",
          e.title AS "eventTitle",
          COALESCE(r.payment_status, 'Completed') AS status,
          COALESCE(r.payment_method, 'Standard') AS method,
          r.transaction_id AS "transactionId"
        FROM registrations r
        JOIN events e ON r.event_id = e.id
        ORDER BY r.created_at DESC
      `);

      res.json({
        payments: paymentsRes.rows
      });

    } catch (error) {
      console.error('Admin payments error:', error);
      res.status(500).json({
        error: 'Internal server error'
      });
    }
  }
);


// GET /api/admin/organizers
router.get(
  '/organizers',
  authenticate,
  authorizeAdmin,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const applicationsRes = await pool.query(`
        SELECT
          id,
          user_id AS "userId",
          name,
          email,
          phone,
          organization,
          organization_type AS "organizationType",
          website,
          experience,
          description,
          event_categories AS "eventCategories",
          status,
          created_at AS "applicationDate",
          updated_at AS "updatedAt"
        FROM organizer_applications
        ORDER BY created_at DESC
      `);

      const registeredRes = await pool.query(`
        SELECT
          id AS "userId",
          name,
          email,
          created_at AS "registeredDate"
        FROM users
        WHERE LOWER(role) = 'organizer'
        ORDER BY created_at DESC
      `);

      res.json({
        organizers: applicationsRes.rows,
        registeredOrganizers: registeredRes.rows
      });

    } catch (error) {
      console.error('Error fetching organizers:', error);
      res.status(500).json({
        error: 'Internal server error'
      });
    }
  }
);


// PATCH /api/admin/organizers/:id
router.patch(
  '/organizers/:id',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (
        status !== 'Approved' &&
        status !== 'Rejected' &&
        status !== 'Pending'
      ) {
        res.status(400).json({
          error: 'Status must be Approved, Rejected, or Pending.'
        });
        return;
      }

      const updateRes = await pool.query(
        `UPDATE organizer_applications
         SET status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING
           id,
           user_id AS "userId",
           name,
           email,
           phone,
           organization,
           organization_type AS "organizationType",
           website,
           experience,
           description,
           event_categories AS "eventCategories",
           status,
           created_at AS "applicationDate",
           updated_at AS "updatedAt"`,
        [status, id]
      );

      if (updateRes.rows.length === 0) {
        res.status(404).json({
          error: 'Organizer application not found.'
        });
        return;
      }

      const application = updateRes.rows[0];

      if (status === 'Approved') {
        await pool.query(
          `UPDATE users
           SET role = 'organizer'
           WHERE LOWER(email) = LOWER($1) AND role != 'admin'`,
          [application.email]
        );
      } else if (status === 'Rejected') {
        await pool.query(
          `UPDATE users
           SET role = 'attendee'
           WHERE LOWER(email) = LOWER($1) AND role = 'organizer'`,
          [application.email]
        );
      }

      res.json({
        message: `Organizer ${status.toLowerCase()} successfully.`,
        organizer: application
      });

    } catch (error) {
      console.error('Error updating organizer status:', error);
      res.status(500).json({
        error: 'Internal server error'
      });
    }
  }
);


// GET /api/admin/cancellation-requests
// Fetch cancellation requests and their payment details
router.get(
  '/cancellation-requests',
  authenticate,
  authorizeAdmin,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await pool.query(`
        SELECT
          r.id AS "bookingId",
          r.user_id AS "userId",
          r.event_id AS "eventId",
          r.attendee_name AS "attendeeName",
          r.attendee_email AS "attendeeEmail",
          r.quantity,
          r.total_price AS "totalPrice",
          r.payment_status AS "paymentStatus",
          r.payment_method AS "paymentMethod",
          r.transaction_id AS "transactionId",
          r.cancellation_status AS "cancellationStatus",
          r.cancellation_reason AS "cancellationReason",
          r.cancellation_requested_at AS "requestedAt",
          r.cancelled_at AS "cancelledAt",
          r.refund_status AS "refundStatus",
          r.refund_amount AS "refundAmount",
          r.refund_id AS "refundId",
          r.refunded_at AS "refundedAt",
          e.title AS "eventTitle",
          e.event_date AS "eventDate",
          e.location AS "eventLocation"
        FROM registrations r
        JOIN events e ON r.event_id = e.id
        WHERE r.cancellation_status IN ('Requested', 'Rejected', 'Cancelled')
        ORDER BY r.cancellation_requested_at DESC NULLS LAST
      `);

      res.json({
        success: true,
        count: result.rows.length,
        requests: result.rows
      });

    } catch (error) {
      console.error('Admin cancellation requests error:', error);
      res.status(500).json({
        error: 'Failed to fetch cancellation requests.'
      });
    }
  }
);


// PATCH /api/admin/cancellation-requests/:id
// Approve or reject a cancellation request
router.patch(
  '/cancellation-requests/:id',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const id = String(req.params.id);
      const { status } = req.body;

      if (!/^\d+$/.test(id)) {
        res.status(400).json({
          error: 'Invalid booking ID.'
        });
        return;
      }

      if (status !== 'Approved' && status !== 'Rejected') {
        res.status(400).json({
          error: 'Status must be Approved or Rejected.'
        });
        return;
      }

      const bookingResult = await pool.query(
        `SELECT *
         FROM registrations
         WHERE id = $1
         AND cancellation_status = 'Requested'`,
        [Number(id)]
      );

      if (bookingResult.rows.length === 0) {
        res.status(404).json({
          error: 'Pending cancellation request not found.'
        });
        return;
      }

      const booking = bookingResult.rows[0];

      const isPaid =
        Number(booking.total_price) > 0 &&
        ['completed', 'paid', 'successful'].includes(
          String(booking.payment_status).toLowerCase()
        );

      const newCancellationStatus =
        status === 'Approved' ? 'Cancelled' : 'Rejected';

      const newRefundStatus =
        status === 'Approved' && isPaid
          ? 'Pending'
          : 'Not Required';

      const newRefundAmount =
        status === 'Approved' && isPaid
          ? Number(booking.total_price)
          : 0;

      const updateResult = await pool.query(
        `UPDATE registrations
         SET cancellation_status = $1,
             cancelled_at = CASE
               WHEN $2::boolean THEN CURRENT_TIMESTAMP
               ELSE NULL
             END,
             refund_status = $3,
             refund_amount = $4
         WHERE id = $5
         AND cancellation_status = 'Requested'
         RETURNING *`,
        [
          newCancellationStatus,
          status === 'Approved',
          newRefundStatus,
          newRefundAmount,
          Number(id)
        ]
      );

      if (updateResult.rows.length === 0) {
        res.status(409).json({
          error: 'This cancellation request has already been processed.'
        });
        return;
      }

      // Notify the attendee
      if (booking.user_id) {
        try {
          await pool.query(
            `INSERT INTO notifications
             (user_id, event_id, title, message, type)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              booking.user_id,
              booking.event_id,
              status === 'Approved'
                ? 'Cancellation Approved'
                : 'Cancellation Rejected',
              status === 'Approved'
                ? (
                    isPaid
                      ? 'Your cancellation has been approved. Your refund is pending processing.'
                      : 'Your cancellation has been approved.'
                  )
                : 'Your cancellation request was rejected by the admin.',
              'cancellation'
            ]
          );
        } catch (notificationError) {
          console.error(
            'Admin cancellation notification error:',
            notificationError
          );
        }
      }

      res.json({
        success: true,
        message:
          status === 'Approved'
            ? (
                isPaid
                  ? 'Cancellation approved. Refund is still pending processing.'
                  : 'Cancellation approved successfully.'
              )
            : 'Cancellation request rejected.',
        booking: updateResult.rows[0]
      });

    } catch (error) {
      console.error('Admin cancellation update error:', error);
      res.status(500).json({
        error: 'Failed to update cancellation request.'
      });
    }
  }
);

// POST /api/admin/cancellation-requests/:id/refund
// Process an approved cancellation refund through Razorpay
router.post(
  '/cancellation-requests/:id/refund',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    const id = String(req.params.id);
    let refundRequestStarted = false;

    try {
      if (!/^\d+$/.test(id)) {
        res.status(400).json({ error: 'Invalid booking ID.' });
        return;
      }

      // Reserve this refund so two admins cannot process it simultaneously.
      const reserveResult = await pool.query(
        `UPDATE registrations
         SET refund_status = 'Processing'
         WHERE id = $1
           AND cancellation_status = 'Cancelled'
           AND refund_status = 'Pending'
           AND refund_id IS NULL
         RETURNING id, user_id, event_id, refund_amount`,
        [Number(id)]
      );

      if (reserveResult.rows.length === 0) {
        res.status(409).json({
          error: 'Refund is not pending, cancellation is not approved, or refund has already been initiated.'
        });
        return;
      }

      const booking = reserveResult.rows[0];

      // Find the captured Razorpay payment.
      const paymentResult = await pool.query(
        `SELECT
           razorpay_payment_id,
           amount,
           currency,
           status
         FROM payments
         WHERE registration_id = $1
           AND razorpay_payment_id IS NOT NULL
         ORDER BY created_at DESC
         LIMIT 1`,
        [booking.id]
      );

      if (paymentResult.rows.length === 0) {
        await pool.query(
          `UPDATE registrations
           SET refund_status = 'Pending'
           WHERE id = $1 AND refund_status = 'Processing'`,
          [booking.id]
        );

        res.status(400).json({
          error: 'Razorpay payment ID not found.'
        });
        return;
      }

      const payment = paymentResult.rows[0];

      if (
        payment.status !== 'Paid' ||
        payment.currency !== 'INR'
      ) {
        await pool.query(
          `UPDATE registrations
           SET refund_status = 'Pending'
           WHERE id = $1 AND refund_status = 'Processing'`,
          [booking.id]
        );

        res.status(400).json({
          error: 'A successfully paid INR transaction is required.'
        });
        return;
      }

      const refundAmountPaise = Math.round(
        Number(booking.refund_amount) * 100
      );

      if (
        !Number.isSafeInteger(refundAmountPaise) ||
        refundAmountPaise <= 0 ||
        refundAmountPaise !== Number(payment.amount)
      ) {
        await pool.query(
          `UPDATE registrations
           SET refund_status = 'Pending'
           WHERE id = $1 AND refund_status = 'Processing'`,
          [booking.id]
        );

        res.status(400).json({
          error: 'Refund amount does not match the original payment.'
        });
        return;
      }

      const razorpay = getRazorpay();

      // Confirm payment is captured before requesting a refund.
      const razorpayPayment: any =
        await razorpay.payments.fetch(
          payment.razorpay_payment_id
        );

      if (razorpayPayment.status !== 'captured') {
        await pool.query(
          `UPDATE registrations
           SET refund_status = 'Pending'
           WHERE id = $1 AND refund_status = 'Processing'`,
          [booking.id]
        );

        res.status(400).json({
          error: 'Razorpay payment is not captured.'
        });
        return;
      }

      // A stable receipt helps prevent duplicate refund requests.
      const receipt = `eventify_refund_${booking.id}`;

      refundRequestStarted = true;

      const refund: any = await razorpay.payments.refund(
        payment.razorpay_payment_id,
        {
          amount: refundAmountPaise,
          receipt,
          notes: {
            bookingId: String(booking.id),
            reason: 'Approved Eventify booking cancellation'
          }
        }
      );

      const finalRefundStatus =
        refund.status === 'processed'
          ? 'Processed'
          : 'Processing';

      // Save Razorpay's refund ID and current status.
      await pool.query(
        `UPDATE registrations
         SET refund_id = $1,
             refund_status = $2,
             refunded_at = CASE
               WHEN $2 = 'Processed' THEN CURRENT_TIMESTAMP
               ELSE NULL
             END
         WHERE id = $3
           AND refund_status = 'Processing'`,
        [
          refund.id,
          finalRefundStatus,
          booking.id
        ]
      );

      if (finalRefundStatus === 'Processed') {
        await pool.query(
          `UPDATE payments
           SET status = 'Refunded',
               updated_at = CURRENT_TIMESTAMP
           WHERE razorpay_payment_id = $1`,
          [payment.razorpay_payment_id]
        );
      }

      // Notify the attendee.
      if (booking.user_id) {
        await pool.query(
          `INSERT INTO notifications
           (user_id, event_id, title, message, type)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            booking.user_id,
            booking.event_id,
            'Refund Initiated',
            finalRefundStatus === 'Processed'
              ? 'Your cancellation refund has been processed successfully.'
              : 'Your cancellation refund has been initiated and is being processed by Razorpay.',
            'payment'
          ]
        );
      }

      res.json({
        success: true,
        message:
          finalRefundStatus === 'Processed'
            ? 'Refund processed successfully.'
            : 'Refund initiated successfully. Razorpay is processing it.',
        refundId: refund.id,
        refundStatus: finalRefundStatus,
        amount: refund.amount
      });

    } catch (error) {
      console.error('Admin Razorpay refund error:', error);

      // Before contacting Razorpay, it is safe to release the reservation.
      // After the request starts, keep Processing until its outcome is checked.
      if (!refundRequestStarted) {
        await pool.query(
          `UPDATE registrations
           SET refund_status = 'Pending'
           WHERE id = $1 AND refund_status = 'Processing'`,
          [Number(id)]
        ).catch((dbError) => {
          console.error('Refund status reset error:', dbError);
        });
      }

      res.status(500).json({
        error: refundRequestStarted
          ? 'Refund request outcome could not be confirmed. Check Razorpay Dashboard before retrying.'
          : 'Unable to prepare the refund request.'
      });
    }
  }
);
export default router;