const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const familyAuthRoutes = require('./routes/familyAuth');
const homepageRoutes = require('./routes/homepage');
const homepageCardsRoutes = require('./routes/homepageCards');
const slidesRoutes = require('./routes/slides');
const announcementsRoutes = require('./routes/announcements');
const settingsRoutes = require('./routes/settings');
const sidebarLinksRoutes = require('./routes/sidebarLinks');
const uploadRoutes = require('./routes/uploads');
const authenticateToken = require('./middleware/auth');
const familyAccess = require('./middleware/familyAccess');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.resolve(__dirname, '../frontend/public/uploads')));

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Test database connection
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

// Routes
app.get('/', (req, res) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://127.0.0.1:5173';
  res.redirect(frontendUrl);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Family Website API is running' });
});

// Auth routes
app.use('/api/auth', authRoutes);
app.use('/api/family-auth', familyAuthRoutes);

// Homepage routes
app.use('/api/homepage', homepageRoutes);

// Homepage card routes
app.use('/api/homepage-cards', homepageCardsRoutes);

// Slides routes
app.use('/api/slides', slidesRoutes);

// Announcements routes
app.use('/api/announcements', announcementsRoutes);

// Settings routes
app.use('/api/settings', settingsRoutes);

// Sidebar links routes
app.use('/api/sidebar-links', sidebarLinksRoutes);

// Upload routes
app.use('/api/uploads', uploadRoutes);

// Family members routes
app.get('/api/members', familyAccess, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM members ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/members/:id', familyAccess, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM members WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Member not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching member:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/members', authenticateToken, async (req, res) => {
  const { name, email, relationship, bio, profile_image_url, memorial_audio_url, gender, birth_date, death_date, is_alive, is_root_ancestor } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO members
        (name, email, relationship, bio, profile_image_url, memorial_audio_url, gender, birth_date, death_date, is_alive, is_root_ancestor)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, true), COALESCE($11, false))
       RETURNING *`,
      [
        name,
        email || null,
        relationship,
        bio,
        profile_image_url,
        memorial_audio_url || null,
        gender || null,
        birth_date || null,
        death_date || null,
        is_alive,
        is_root_ancestor
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating member:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/members/memorial-audio/bulk', authenticateToken, async (req, res) => {
  const { memorial_audio_url, overwrite } = req.body;

  if (!memorial_audio_url) {
    return res.status(400).json({ error: 'Memorial audio URL is required' });
  }

  try {
    const result = await pool.query(
      `UPDATE members
       SET memorial_audio_url = $1,
           updated_at = NOW()
       WHERE is_alive = false
         AND ($2::boolean = true OR memorial_audio_url IS NULL OR memorial_audio_url = '')
       RETURNING id, name, memorial_audio_url`,
      [memorial_audio_url, Boolean(overwrite)]
    );

    res.json({
      message: 'Memorial audio applied successfully',
      updated_count: result.rowCount,
      members: result.rows
    });
  } catch (error) {
    console.error('Error bulk updating memorial audio:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/members/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, email, relationship, bio, profile_image_url, memorial_audio_url, gender, birth_date, death_date, is_alive, is_root_ancestor } = req.body;
  try {
    const result = await pool.query(
      `UPDATE members
       SET name = $1,
           email = $2,
           relationship = $3,
           bio = $4,
           profile_image_url = $5,
           memorial_audio_url = $6,
           gender = $7,
           birth_date = $8,
           death_date = $9,
           is_alive = COALESCE($10, true),
           is_root_ancestor = COALESCE($11, false),
           updated_at = NOW()
       WHERE id = $12
       RETURNING *`,
      [
        name,
        email || null,
        relationship,
        bio,
        profile_image_url,
        memorial_audio_url || null,
        gender || null,
        birth_date || null,
        death_date || null,
        is_alive,
        is_root_ancestor,
        id
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Member not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating member:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/members/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM members WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Member not found' });
    }
    res.json({ message: 'Member deleted successfully' });
  } catch (error) {
    console.error('Error deleting member:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Family tree relationship routes
app.get('/api/family-relationships', familyAccess, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        fr.*,
        p1.name AS person1_name,
        p2.name AS person2_name
      FROM family_relationships fr
      JOIN members p1 ON fr.person1_id = p1.id
      JOIN members p2 ON fr.person2_id = p2.id
      ORDER BY fr.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching family relationships:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/family-relationships', authenticateToken, async (req, res) => {
  const { person1_id, person2_id, relationship_type } = req.body;

  if (!person1_id || !person2_id || !relationship_type) {
    return res.status(400).json({ error: 'Both people and relationship type are required' });
  }

  if (Number(person1_id) === Number(person2_id)) {
    return res.status(400).json({ error: 'Please choose two different family members' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO family_relationships (person1_id, person2_id, relationship_type) VALUES ($1, $2, $3) RETURNING *',
      [person1_id, person2_id, relationship_type]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating family relationship:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/family-relationships/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { person1_id, person2_id, relationship_type } = req.body;

  if (!person1_id || !person2_id || !relationship_type) {
    return res.status(400).json({ error: 'Both people and relationship type are required' });
  }

  if (Number(person1_id) === Number(person2_id)) {
    return res.status(400).json({ error: 'Please choose two different family members' });
  }

  try {
    const result = await pool.query(
      'UPDATE family_relationships SET person1_id = $1, person2_id = $2, relationship_type = $3 WHERE id = $4 RETURNING *',
      [person1_id, person2_id, relationship_type, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Relationship not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating family relationship:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/family-relationships/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM family_relationships WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Relationship not found' });
    }

    res.json({ message: 'Relationship deleted successfully' });
  } catch (error) {
    console.error('Error deleting family relationship:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Events routes
app.get('/api/events', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM events ORDER BY date ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/events/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/events', authenticateToken, async (req, res) => {
  const { title, description, date, time, location } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO events (title, description, date, time, location) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, description, date, time, location]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/events/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, description, date, time, location } = req.body;
  try {
    const result = await pool.query(
      'UPDATE events SET title = $1, description = $2, date = $3, time = $4, location = $5, updated_at = NOW() WHERE id = $6 RETURNING *',
      [title, description, date, time, location, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/events/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM events WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// News routes
app.get('/api/news', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM news ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching news:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Contributions routes
app.get('/api/contributions', familyAccess, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, m.name AS member_name
      FROM contributions c
      LEFT JOIN members m ON c.member_id = m.id
      ORDER BY c.date DESC, c.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching contributions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/contributions', authenticateToken, async (req, res) => {
  const { member_id, type, description, amount, date } = req.body;

  if (!type || !date) {
    return res.status(400).json({ error: 'Type and date are required' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO contributions (member_id, type, description, amount, date) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [member_id || null, type, description, amount || null, date]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating contribution:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/contributions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { member_id, type, description, amount, date } = req.body;

  if (!type || !date) {
    return res.status(400).json({ error: 'Type and date are required' });
  }

  try {
    const result = await pool.query(
      'UPDATE contributions SET member_id = $1, type = $2, description = $3, amount = $4, date = $5 WHERE id = $6 RETURNING *',
      [member_id || null, type, description, amount || null, date, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Contribution not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating contribution:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/contributions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM contributions WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Contribution not found' });
    }

    res.json({ message: 'Contribution deleted successfully' });
  } catch (error) {
    console.error('Error deleting contribution:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Redirect browser admin requests to the frontend app in development.
app.get(['/admin', '/admin/*'], (req, res) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://127.0.0.1:5173';
  res.redirect(`${frontendUrl}${req.originalUrl}`);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
