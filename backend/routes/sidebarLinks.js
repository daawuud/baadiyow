const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const authenticateToken = require('../middleware/auth');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM sidebar_links WHERE is_active = true ORDER BY display_order ASC, id ASC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching sidebar links:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM sidebar_links ORDER BY display_order ASC, id ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching sidebar links:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const { title, url, link_type, display_order, is_active } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: 'Title and URL are required' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO sidebar_links (title, url, link_type, display_order, is_active) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, url, link_type || 'quick_link', display_order || 0, is_active !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating sidebar link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM sidebar_links WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sidebar link not found' });
    }

    res.json({ message: 'Sidebar link deleted successfully' });
  } catch (error) {
    console.error('Error deleting sidebar link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
