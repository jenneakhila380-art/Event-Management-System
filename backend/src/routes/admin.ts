import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { authenticate, authorizeAdmin } from '../middleware/auth';

const router = Router();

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
          COALESCE(SUM(total_price), 0) AS total_revenue,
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

      // Booking and revenue analytics for the last 7 days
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
          r.attendee_name,
          r.attendee_email,
          r.quantity,
          r.total_price,
          r.created_at AS "date",
          e.title AS "eventTitle",
          'Completed' AS status,
          'Credit / UPI' AS method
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

export default router;