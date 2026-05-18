const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const authenticateToken = require('../middleware/auth');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Get all slides
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM slides ORDER BY display_order ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching slides:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single slide
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM slides WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Slide not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching slide:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create slide (admin only)
router.post('/', authenticateToken, async (req, res) => {
  const { title, content, image_url, image_fit, display_order } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO slides (title, content, image_url, image_fit, display_order) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, content, image_url, image_fit || 'auto', display_order || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating slide:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update slide (admin only)
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, content, image_url, image_fit, display_order, is_active } = req.body;

  try {
    const result = await pool.query(
      'UPDATE slides SET title = $1, content = $2, image_url = $3, image_fit = $4, display_order = $5, is_active = $6, updated_at = NOW() WHERE id = $7 RETURNING *',
      [title, content, image_url, image_fit || 'auto', display_order, is_active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Slide not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating slide:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete slide (admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM slides WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Slide not found' });
    }

    res.json({ message: 'Slide deleted successfully' });
  } catch (error) {
    console.error('Error deleting slide:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reorder slides
router.put('/reorder/batch', authenticateToken, async (req, res) => {
  const { slides } = req.body;

  try {
    for (const slide of slides) {
      await pool.query('UPDATE slides SET display_order = $1, updated_at = NOW() WHERE id = $2', [slide.display_order, slide.id]);
    }
    res.json({ message: 'Slides reordered successfully' });
  } catch (error) {
    console.error('Error reordering slides:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
