import { Router, Response } from 'express';
import Razorpay from 'razorpay';
import { query, pool } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import crypto from 'crypto';

const router = Router();

// Initialize Razorpay
const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay API credentials are missing.');
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

// 
// POST /api/payments/create-order
//

router.post(
  '/create-order',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { bookingId } = req.body;
      const authUser = req.user;

      if (!authUser) {
        res.status(401).json({
          error: 'Authentication required',
        });
        return;
      }

      if (!bookingId) {
        res.status(400).json({
          error: 'Booking ID is required',
        });
        return;
      }

      if (
        !process.env.RAZORPAY_KEY_ID ||
        !process.env.RAZORPAY_KEY_SECRET
      ) {
        res.status(500).json({
          error: 'Razorpay keys are not configured',
        });
        return;
      }

      // Get booking belonging to logged-in user
      const bookingResult = await query(
        `SELECT *
         FROM registrations
         WHERE id = $1 AND user_id = $2`,
        [bookingId, authUser.userId]
      );

      if (bookingResult.rows.length === 0) {
        res.status(404).json({
          error: 'Booking not found',
        });
        return;
      }

      const booking = bookingResult.rows[0];

      if (booking.payment_status === 'Completed') {
        res.status(400).json({
          error: 'This booking is already paid',
        });
        return;
      }

      // Check existing payment order
      const existingPayment = await query(
        `SELECT razorpay_order_id, amount, currency
         FROM payments
         WHERE registration_id = $1
           AND status = 'Created'
         ORDER BY created_at DESC
         LIMIT 1`,
        [booking.id]
      );

      if (existingPayment.rows.length > 0) {
        const existingOrder = existingPayment.rows[0];

        const expectedAmount = Math.round(
          Number(booking.total_price) * 100
        );

        if (
          Number(existingOrder.amount) === expectedAmount &&
          existingOrder.currency === 'INR'
        ) {
          res.status(200).json({
            message: 'Existing payment order found',
            orderId: existingOrder.razorpay_order_id,
            amount: existingOrder.amount,
            currency: existingOrder.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
            bookingId: booking.id,
          });
          return;
        }
      }

      // Convert rupees to paise
      const amountInPaise = Math.round(
        Number(booking.total_price) * 100
      );

      if (
        !Number.isSafeInteger(amountInPaise) ||
        amountInPaise <= 0
      ) {
        res.status(400).json({
          error: 'Invalid payment amount',
        });
        return;
      }

      // Create Razorpay order
      const order = await getRazorpay().orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `booking_${booking.id}`,
        notes: {
          bookingId: String(booking.id),
          userId: String(authUser.userId),
        },
      });

      // Save payment order in database
      await query(
        `INSERT INTO payments
         (registration_id, razorpay_order_id, amount, currency, status)
         VALUES ($1, $2, $3, $4, 'Created')`,
        [
          booking.id,
          order.id,
          amountInPaise,
          'INR',
        ]
      );

      res.status(201).json({
        message: 'Razorpay order created successfully',
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        bookingId: booking.id,
      });
    } catch (error) {
      console.error('Razorpay order creation error:', error);

      res.status(500).json({
        error: 'Unable to create payment order',
      });
    }
  }
);

// ==========================================
// POST /api/payments/verify
// ==========================================

router.post(
  '/verify',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    const authUser = req.user;

    if (!authUser) {
      res.status(401).json({
        error: 'Authentication required',
      });
      return;
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      typeof razorpay_order_id !== 'string' ||
      typeof razorpay_payment_id !== 'string' ||
      typeof razorpay_signature !== 'string' ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      res.status(400).json({
        error: 'Valid payment verification details are required',
      });
      return;
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      res.status(500).json({
        error: 'Razorpay secret is not configured',
      });
      return;
    }

    let client;

    try {
      // Find payment and verify booking ownership
      const paymentResult = await query(
        `SELECT
           p.*,
           r.user_id,
           r.payment_status,
           r.total_price
         FROM payments p
         JOIN registrations r
           ON r.id = p.registration_id
         WHERE p.razorpay_order_id = $1
           AND r.user_id = $2`,
        [razorpay_order_id, authUser.userId]
      );

      if (paymentResult.rows.length === 0) {
        res.status(404).json({
          error: 'Payment order not found',
        });
        return;
      }

      const savedPayment = paymentResult.rows[0];

      // Generate expected signature
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(
          `${razorpay_order_id}|${razorpay_payment_id}`
        )
        .digest('hex');

      const expectedBuffer = Buffer.from(
        expectedSignature,
        'hex'
      );

      const receivedBuffer = Buffer.from(
        razorpay_signature,
        'hex'
      );

      // Compare signatures safely
      if (
        expectedBuffer.length !== receivedBuffer.length ||
        !crypto.timingSafeEqual(
          expectedBuffer,
          receivedBuffer
        )
      ) {
        res.status(400).json({
          error: 'Invalid payment signature',
        });
        return;
      }

      // Fetch payment from Razorpay
      const razorpayPayment: any =
        await getRazorpay().payments.fetch(
          razorpay_payment_id
        );

      if (
        razorpayPayment.order_id !== razorpay_order_id ||
        Number(razorpayPayment.amount) !==
          Number(savedPayment.amount) ||
        razorpayPayment.currency !== savedPayment.currency
      ) {
        res.status(400).json({
          error: 'Payment details do not match the order',
        });
        return;
      }

      // Verify amount against booking total
      const expectedAmount = Math.round(
        Number(savedPayment.total_price) * 100
      );

      if (Number(savedPayment.amount) !== expectedAmount) {
        res.status(400).json({
          error: 'Booking amount does not match payment amount',
        });
        return;
      }

      if (razorpayPayment.status !== 'captured') {
        res.status(400).json({
          error: 'Payment is not captured yet',
          paymentStatus: razorpayPayment.status,
        });
        return;
      }

      // Handle repeated verification
      if (savedPayment.payment_status === 'Completed') {
        if (
          savedPayment.razorpay_payment_id ===
          razorpay_payment_id
        ) {
          res.status(200).json({
            message: 'Payment already verified',
            status: 'Completed',
          });
        } else {
          res.status(409).json({
            error: 'This booking has already been paid using another payment',
          });
        }
        return;
      }

      // Start database transaction
      client = await pool.connect();

      await client.query('BEGIN');

      // Lock payment and booking records
      const lockedResult = await client.query(
        `SELECT
           p.*,
           r.user_id,
           r.payment_status,
           r.total_price
         FROM payments p
         JOIN registrations r
           ON r.id = p.registration_id
         WHERE p.razorpay_order_id = $1
           AND r.user_id = $2
         FOR UPDATE OF p, r`,
        [razorpay_order_id, authUser.userId]
      );

      if (lockedResult.rows.length === 0) {
        await client.query('ROLLBACK');

        res.status(404).json({
          error: 'Payment order not found',
        });
        return;
      }

      const lockedPayment = lockedResult.rows[0];

      // Check if another request already completed payment
      if (lockedPayment.payment_status === 'Completed') {
        await client.query('ROLLBACK');

        if (
          lockedPayment.razorpay_payment_id ===
          razorpay_payment_id
        ) {
          res.status(200).json({
            message: 'Payment already verified',
            status: 'Completed',
          });
        } else {
          res.status(409).json({
            error: 'This booking has already been paid using another payment',
          });
        }
        return;
      }

      if (lockedPayment.status !== 'Created') {
        await client.query('ROLLBACK');

        res.status(409).json({
          error: 'This payment order cannot be verified',
        });
        return;
      }

      // Update payments table
      const paymentUpdate = await client.query(
        `UPDATE payments
         SET razorpay_payment_id = $1,
             status = 'Paid'
         WHERE razorpay_order_id = $2
           AND status = 'Created'`,
        [
          razorpay_payment_id,
          razorpay_order_id,
        ]
      );

      if (paymentUpdate.rowCount !== 1) {
        throw new Error('Payment record could not be updated');
      }

      // Update registrations table
      const bookingUpdate = await client.query(
        `UPDATE registrations
         SET payment_status = 'Completed',
             payment_method = 'Razorpay',
             transaction_id = $1,
             payment_date = CURRENT_TIMESTAMP
         WHERE id = $2
           AND user_id = $3
           AND payment_status <> 'Completed'`,
        [
          razorpay_payment_id,
          lockedPayment.registration_id,
          authUser.userId,
        ]
      );

      if (bookingUpdate.rowCount !== 1) {
        throw new Error('Booking record could not be updated');
      }
      // Create payment success notification
await client.query(
  `INSERT INTO notifications
   (user_id, event_id, title, message, type)
   SELECT
     r.user_id,
     r.event_id,
     'Payment Successful',
     'Your payment for ' || e.title || ' was successful. Your tickets are confirmed.',
     'payment'
   FROM registrations r
   JOIN events e ON e.id = r.event_id
   WHERE r.id = $1`,
  [lockedPayment.registration_id]
);

      // Commit transaction
      await client.query('COMMIT');

      res.status(200).json({
        message: 'Payment verified successfully',
        status: 'Completed',
        bookingId: lockedPayment.registration_id,
        paymentId: razorpay_payment_id,
      });
    } catch (error) {
      if (client) {
        try {
          await client.query('ROLLBACK');
        } catch (rollbackError) {
          console.error('Rollback error:', rollbackError);
        }
      }

      console.error('Payment verification error:', error);

      res.status(500).json({
        error: 'Payment verification failed',
      });
    } finally {
      if (client) {
        client.release();
      }
    }
  }
);

export default router;