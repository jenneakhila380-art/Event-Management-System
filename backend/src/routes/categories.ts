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
      LEFT JOIN events e
        ON LOWER(TRIM(e.category)) = LOWER(TRIM(c.name))
      GROUP BY c.id
      ORDER BY c.id ASC
    `);

    res.json({
      success: true,
      categories: result.rows
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories.' });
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
        [
          cleanName,
          String(description || '').trim(),
          String(icon || 'category').trim() || 'category'
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        category: {
          ...insertRes.rows[0],
          count: 0
        }
      });
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({ error: 'Failed to create category.' });
    }
  }
);

// PUT /api/categories/:id
router.put(
  '/:id',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
      const { id } = req.params;
      const { name, description, icon } = req.body;
      const cleanName = String(name || '').trim();

      if (!cleanName) {
        res.status(400).json({ error: 'Category name is required.' });
        return;
      }

      await client.query('BEGIN');

      const existing = await client.query(
        'SELECT * FROM categories WHERE id = $1 FOR UPDATE',
        [id]
      );

      if (existing.rows.length === 0) {
        await client.query('ROLLBACK');
        res.status(404).json({ error: 'Category not found.' });
        return;
      }

      const oldName = existing.rows[0].name;

      const duplicate = await client.query(
        `SELECT id FROM categories
         WHERE LOWER(name) = LOWER($1) AND id != $2`,
        [cleanName, id]
      );

      if (duplicate.rows.length > 0) {
        await client.query('ROLLBACK');
        res.status(409).json({
          error: 'Another category already has this name.'
        });
        return;
      }

      // Update category details
      const updateRes = await client.query(
        `UPDATE categories
         SET name = $1,
             description = $2,
             icon = $3
         WHERE id = $4
         RETURNING id, name, description, icon, created_at`,
        [
          cleanName,
          String(description || '').trim(),
          String(icon || 'category').trim() || 'category',
          id
        ]
      );

      // Update existing events to use the renamed category
      await client.query(
        `UPDATE events
         SET category = $1
         WHERE LOWER(TRIM(category)) = LOWER(TRIM($2))`,
        [cleanName.toLowerCase(), oldName]
      );

      const countRes = await client.query(
        `SELECT COUNT(*)::int AS count
         FROM events
         WHERE LOWER(TRIM(category)) = LOWER(TRIM($1))`,
        [cleanName]
      );

      await client.query('COMMIT');

      res.json({
        success: true,
        message: 'Category and related events updated successfully.',
        category: {
          ...updateRes.rows[0],
          count: countRes.rows[0].count
        }
      });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating category:', error);
      res.status(500).json({ error: 'Failed to update category.' });
    } finally {
      client.release();
    }
  }
);

// DELETE /api/categories/:id
router.delete(
  '/:id',
  authenticate,
  authorizeAdmin,
  async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
      const { id } = req.params;

      await client.query('BEGIN');

      const existing = await client.query(
        'SELECT * FROM categories WHERE id = $1 FOR UPDATE',
        [id]
      );

      if (existing.rows.length === 0) {
        await client.query('ROLLBACK');
        res.status(404).json({ error: 'Category not found.' });
        return;
      }

      const categoryName = existing.rows[0].name;

      const eventCount = await client.query(
        `SELECT COUNT(*)::int AS count
         FROM events
         WHERE LOWER(TRIM(category)) = LOWER(TRIM($1))`,
        [categoryName]
      );

      if (eventCount.rows[0].count > 0) {
        await client.query('ROLLBACK');
        res.status(409).json({
          error: `Cannot delete "${categoryName}" because ${eventCount.rows[0].count} event(s) use this category.`
        });
        return;
      }

      await client.query(
        'DELETE FROM categories WHERE id = $1',
        [id]
      );

      await client.query('COMMIT');

      res.json({
        success: true,
        message: 'Category deleted successfully.',
        id
      });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error deleting category:', error);
      res.status(500).json({ error: 'Failed to delete category.' });
    } finally {
      client.release();
    }
  }
);

export default router;