const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const authenticateToken = require('../middleware/auth');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Get footer settings
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM footer_settings ORDER BY updated_at DESC LIMIT 1');
    if (result.rows.length === 0) {
      return res.json({
        contact_email: 'daudshuuti@daudshuuti.ca',
        contact_phone: '(587) 974-7974',
        copyright_text: '© 2024 Badiyow Family. All rights reserved.'
      });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching footer settings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update footer settings (admin only)
router.put('/', authenticateToken, async (req, res) => {
  const { contact_email, contact_phone, whatsapp_link, facebook_link, instagram_link, twitter_link, copyright_text } = req.body;

  try {
    // Check if record exists
    const exists = await pool.query('SELECT id FROM footer_settings LIMIT 1');

    if (exists.rows.length === 0) {
      // Insert new record
      const result = await pool.query(
        'INSERT INTO footer_settings (contact_email, contact_phone, whatsapp_link, facebook_link, instagram_link, twitter_link, copyright_text) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [contact_email, contact_phone, whatsapp_link, facebook_link, instagram_link, twitter_link, copyright_text]
      );
      return res.json(result.rows[0]);
    }

    // Update existing record
    const result = await pool.query(
      'UPDATE footer_settings SET contact_email = $1, contact_phone = $2, whatsapp_link = $3, facebook_link = $4, instagram_link = $5, twitter_link = $6, copyright_text = $7, updated_at = NOW() WHERE id = (SELECT id FROM footer_settings LIMIT 1) RETURNING *',
      [contact_email, contact_phone, whatsapp_link, facebook_link, instagram_link, twitter_link, copyright_text]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating footer settings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;