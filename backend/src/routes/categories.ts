import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { authenticate, authorizeAdmin } from '../middleware/auth';

const router = Router();

// GET /api/categories
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT
        c.id,
        c.name,
        c.description,
        c.icon,
        c.created_at,
        COUNT(e.id)::int AS count
      FROM categories c
      LEFT JOIN events e ON LOWER(e.category) = LOWER(c.name)
      GROUP BY c.id
      ORDER BY c.id ASC
    `);

    res.json({ categories: result.rows });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/categories
router.post(
  '/',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, description, icon } = req.body;
      const cleanName = String(name || '').trim();

      if (!cleanName) {
        res.status(400).json({ error: 'Category name is required.' });
        return;
      }

      const duplicate = await pool.query(
        'SELECT id FROM categories WHERE LOWER(name) = LOWER($1)',
        [cleanName]
      );
      if (duplicate.rows.length > 0) {
        res.status(409).json({ error: 'This category already exists.' });
        return;
      }

      const insertRes = await pool.query(
        `INSERT INTO categories (name, description, icon)
         VALUES ($1, $2, $3)
         RETURNING id, name, description, icon, created_at`,
        [cleanName, String(description || '').trim(), String(icon || 'category').trim() || 'category']
      );

      res.status(201).json({
        message: 'Category created successfully.',
        category: { ...insertRes.rows[0], count: 0 },
      });
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// PUT /api/categories/:id
router.put(
  '/:id',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, description, icon } = req.body;
      const cleanName = String(name || '').trim();

      if (!cleanName) {
        res.status(400).json({ error: 'Category name is required.' });
        return;
      }

      const duplicate = await pool.query(
        'SELECT id FROM categories WHERE LOWER(name) = LOWER($1) AND id != $2',
        [cleanName, id]
      );
      if (duplicate.rows.length > 0) {
        res.status(409).json({ error: 'Another category already has this name.' });
        return;
      }

      const updateRes = await pool.query(
        `UPDATE categories
         SET name = $1, description = $2, icon = $3
         WHERE id = $4
         RETURNING id, name, description, icon, created_at`,
        [cleanName, String(description || '').trim(), String(icon || 'category').trim() || 'category', id]
      );

      if (updateRes.rows.length === 0) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }

      const countRes = await pool.query(
        'SELECT COUNT(*)::int AS count FROM events WHERE LOWER(category) = LOWER($1)',
        [cleanName]
      );

      res.json({
        message: 'Category updated successfully.',
        category: { ...updateRes.rows[0], count: countRes.rows[0].count },
      });
    } catch (error) {
      console.error('Error updating category:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// DELETE /api/categories/:id
router.delete(
  '/:id',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const delRes = await pool.query(
        'DELETE FROM categories WHERE id = $1 RETURNING id',
        [id]
      );

      if (delRes.rows.length === 0) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }

      res.json({ message: 'Category deleted successfully.', id });
    } catch (error) {
      console.error('Error deleting category:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
