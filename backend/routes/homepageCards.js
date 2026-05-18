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
      'SELECT * FROM homepage_cards WHERE is_active = true ORDER BY display_order ASC, id ASC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching homepage cards:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM homepage_cards ORDER BY display_order ASC, id ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching homepage cards:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const { title, content, link_url, display_order, is_active } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO homepage_cards (title, content, link_url, display_order, is_active) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, content, link_url || null, display_order || 0, is_active !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating homepage card:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, content, link_url, display_order, is_active } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  try {
    const result = await pool.query(
      'UPDATE homepage_cards SET title = $1, content = $2, link_url = $3, display_order = $4, is_active = $5, updated_at = NOW() WHERE id = $6 RETURNING *',
      [title, content, link_url || null, display_order || 0, is_active !== false, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Homepage card not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating homepage card:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM homepage_cards WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Homepage card not found' });
    }

    res.json({ message: 'Homepage card deleted successfully' });
  } catch (error) {
    console.error('Error deleting homepage card:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
