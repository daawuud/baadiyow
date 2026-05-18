const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const authenticateToken = require('../middleware/auth');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Get announcements
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM announcements WHERE is_published = true ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all announcements (admin)
router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT a.*, u.username FROM announcements a LEFT JOIN users u ON a.author_id = u.id ORDER BY a.created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single announcement
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM announcements WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Announcement not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching announcement:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create announcement (admin only)
router.post('/', authenticateToken, async (req, res) => {
  const { title, content, is_published } = req.body;
  const author_id = req.user.id;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO announcements (title, content, author_id, is_published) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, content, author_id, is_published !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update announcement (admin only)
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, content, is_published } = req.body;

  try {
    const result = await pool.query(
      'UPDATE announcements SET title = $1, content = $2, is_published = $3, updated_at = NOW() WHERE id = $4 RETURNING *',
      [title, content, is_published, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete announcement (admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM announcements WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;