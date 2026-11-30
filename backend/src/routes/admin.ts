import express from 'express';
import { pool } from '../db';
import { authenticate, authorizeAdmin } from '../middleware/auth';

const router = express.Router();

// Get all registered users (Admin only)
router.get('/users', authenticate, authorizeAdmin, async (_req, res) => {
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
});

export default router;