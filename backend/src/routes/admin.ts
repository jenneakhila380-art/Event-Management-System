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
          COALESCE(SUM(CASE WHEN COALESCE(payment_status, 'Completed') = 'Completed' THEN total_price ELSE 0 END), 0) AS total_revenue,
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
      // Fetch all organizer applications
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

      // Fetch all registered organizers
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

export default router;