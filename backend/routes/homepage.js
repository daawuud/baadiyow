const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const authenticateToken = require('../middleware/auth');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Get homepage content
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM homepage_content ORDER BY updated_at DESC LIMIT 1');
    if (result.rows.length === 0) {
      return res.json({
        hero_title: 'Welcome to the Smith Family Network',
        hero_description: 'Connecting generations through shared stories, values, and celebrations.',
        hero_button1_text: 'Explore Family Tree',
        hero_button2_text: 'Join Family Network'
      });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching homepage content:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update homepage content (admin only)
router.put('/', authenticateToken, async (req, res) => {
  const { hero_title, hero_description, hero_image_url, hero_button1_text, hero_button1_link, hero_button2_text, hero_button2_link } = req.body;

  try {
    // Check if record exists
    const exists = await pool.query('SELECT id FROM homepage_content LIMIT 1');

    if (exists.rows.length === 0) {
      // Insert new record
      const result = await pool.query(
        'INSERT INTO homepage_content (hero_title, hero_description, hero_image_url, hero_button1_text, hero_button1_link, hero_button2_text, hero_button2_link) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [hero_title, hero_description, hero_image_url, hero_button1_text, hero_button1_link, hero_button2_text, hero_button2_link]
      );
      return res.json(result.rows[0]);
    }

    // Update existing record
    const result = await pool.query(
      'UPDATE homepage_content SET hero_title = $1, hero_description = $2, hero_image_url = $3, hero_button1_text = $4, hero_button1_link = $5, hero_button2_text = $6, hero_button2_link = $7, updated_at = NOW() WHERE id = (SELECT id FROM homepage_content LIMIT 1) RETURNING *',
      [hero_title, hero_description, hero_image_url, hero_button1_text, hero_button1_link, hero_button2_text, hero_button2_link]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating homepage content:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;