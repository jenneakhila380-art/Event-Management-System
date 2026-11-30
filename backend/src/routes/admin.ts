import { Router, Request, Response } from 'express';
import { query } from '../db';

const router = Router();

// GET /api/admin/stats
router.get('/stats', async (_req: Request, res: Response): Promise<void> => {
  try {
    const eventsCountRes = await query('SELECT COUNT(*) FROM events');
    const bookingsCountRes = await query('SELECT COUNT(*), COALESCE(SUM(total_price), 0) as total_revenue, COALESCE(SUM(quantity), 0) as total_tickets FROM registrations');
    const usersCountRes = await query('SELECT COUNT(*) FROM users');
    const recentBookingsRes = await query(`
      SELECT r.id, r.attendee_name, r.attendee_email, r.quantity, r.total_price, r.created_at, e.title as event_title
      FROM registrations r
      JOIN events e ON r.event_id = e.id
      ORDER BY r.created_at DESC
      LIMIT 10
    `);

    res.json({
      totalEvents: parseInt(eventsCountRes.rows[0].count, 10),
      totalBookings: parseInt(bookingsCountRes.rows[0].count, 10),
      totalTicketsSold: parseInt(bookingsCountRes.rows[0].total_tickets, 10),
      totalRevenue: parseFloat(bookingsCountRes.rows[0].total_revenue),
      totalUsers: parseInt(usersCountRes.rows[0].count, 10),
      recentBookings: recentBookingsRes.rows
    });
  } catch (err: any) {
    console.error('Admin stats error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/users
router.get('/users', async (_req: Request, res: Response): Promise<void> => {
  try {
    const usersRes = await query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    res.json({ users: usersRes.rows });
  } catch (err: any) {
    console.error('Admin users error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/admin/payments
router.get('/payments', async (_req: Request, res: Response): Promise<void> => {
  try {
    const paymentsRes = await query(`
      SELECT r.id as "paymentId", r.attendee_name, r.attendee_email, r.quantity, r.total_price, r.created_at as "date",
             e.title as "eventTitle", 'Completed' as status, 'Credit / UPI' as "method"
      FROM registrations r
      JOIN events e ON r.event_id = e.id
      ORDER BY r.created_at DESC
    `);
    res.json({ payments: paymentsRes.rows });
  } catch (err: any) {
    console.error('Admin payments error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
