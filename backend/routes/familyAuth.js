const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const publicUserFields = 'id, name, email, phone, status, created_at, approved_at';
const FAMILY_SESSION_HOURS = 24;

const getClientIp = (req) => {
  const forwardedFor = req.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor.trim()) {
    return forwardedFor.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || null;
};

const buildFamilyToken = (user, sessionVersion, sessionId) => jwt.sign(
  {
    id: user.id,
    name: user.name,
    email: user.email,
    role: 'family_member',
    status: user.status,
    session_version: sessionVersion,
    session_id: sessionId
  },
  JWT_SECRET,
  { expiresIn: `${FAMILY_SESSION_HOURS}h` }
);

const getApprovedFamilyUser = async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Family login required' });
    return null;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role !== 'family_member') {
      res.status(403).json({ error: 'Family account is not approved' });
      return null;
    }

    const result = await pool.query('SELECT * FROM family_users WHERE id = $1', [decoded.id]);

    if (result.rows.length === 0 || result.rows[0].status !== 'approved') {
      res.status(403).json({ error: 'Family account is not approved' });
      return null;
    }

    if (
      result.rows[0].session_version !== decoded.session_version ||
      result.rows[0].active_session_id !== decoded.session_id
    ) {
      res.status(403).json({ error: 'This account was logged in from another session' });
      return null;
    }

    return result.rows[0];
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
    return null;
  }
};

router.post('/register', async (req, res) => {
  const { name, email, phone, password, note } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO family_users (name, email, phone, password_hash, note)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${publicUserFields}`,
      [name, email.toLowerCase(), phone || null, passwordHash, note || null]
    );

    res.status(201).json({
      message: 'Registration received. An admin must approve your account before you can view private family pages.',
      user: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'This email is already registered' });
    }
    console.error('Error registering family user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password, force } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const result = await pool.query('SELECT * FROM family_users WHERE email = $1', [email.toLowerCase()]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.status !== 'approved') {
      return res.status(403).json({ error: 'Your account is waiting for admin approval' });
    }

    const hasActiveSession =
      user.active_session_id &&
      user.active_session_expires_at &&
      new Date(user.active_session_expires_at).getTime() > Date.now();

    if (hasActiveSession && !force) {
      return res.status(409).json({
        code: 'ACTIVE_SESSION',
        error: 'This account is already logged in on another device or browser.',
        session: {
          started_at: user.active_session_started_at,
          expires_at: user.active_session_expires_at,
          ip: user.last_login_ip,
          device: user.last_login_user_agent
        }
      });
    }

    const sessionId = crypto.randomUUID();
    const sessionResult = await pool.query(
      `UPDATE family_users
       SET session_version = COALESCE(session_version, 0) + 1,
           active_session_id = $2,
           active_session_started_at = NOW(),
           active_session_expires_at = NOW() + ($3::text || ' hours')::interval,
           last_login_ip = $4,
           last_login_user_agent = $5,
           updated_at = NOW()
       WHERE id = $1
       RETURNING session_version`,
      [user.id, sessionId, FAMILY_SESSION_HOURS, getClientIp(req), req.headers['user-agent'] || null]
    );
    const sessionVersion = sessionResult.rows[0].session_version;

    const token = buildFamilyToken(user, sessionVersion, sessionId);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        status: user.status
      }
    });
  } catch (error) {
    console.error('Error logging in family user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/verify', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role !== 'family_member') {
      return res.status(403).json({ error: 'Family account is not approved' });
    }

    const result = await pool.query(
      'SELECT id, name, email, status, session_version, active_session_id FROM family_users WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length === 0 || result.rows[0].status !== 'approved') {
      return res.status(403).json({ error: 'Family account is not approved' });
    }

    if (
      result.rows[0].session_version !== decoded.session_version ||
      result.rows[0].active_session_id !== decoded.session_id
    ) {
      return res.status(403).json({ error: 'This account was logged in from another session' });
    }

    res.json({ valid: true, user: { ...decoded, status: result.rows[0].status } });
  } catch (error) {
    res.status(401).json({ valid: false, error: 'Invalid token' });
  }
});

router.post('/logout', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.json({ message: 'Logged out' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role === 'family_member') {
      await pool.query(
        `UPDATE family_users
         SET active_session_id = NULL,
             active_session_started_at = NULL,
             active_session_expires_at = NULL,
             updated_at = NOW()
         WHERE id = $1 AND active_session_id = $2`,
        [decoded.id, decoded.session_id]
      );
    }

    res.json({ message: 'Logged out' });
  } catch (error) {
    res.json({ message: 'Logged out' });
  }
});

router.get('/me', async (req, res) => {
  const user = await getApprovedFamilyUser(req, res);
  if (!user) return;

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    note: user.note,
    status: user.status,
    created_at: user.created_at,
    approved_at: user.approved_at
  });
});

router.put('/me', async (req, res) => {
  const user = await getApprovedFamilyUser(req, res);
  if (!user) return;

  const { name, phone, note } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  try {
    const result = await pool.query(
      `UPDATE family_users
       SET name = $1, phone = $2, note = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, email, phone, note, status, created_at, approved_at`,
      [name, phone || null, note || null, user.id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating family profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/change-password', async (req, res) => {
  const user = await getApprovedFamilyUser(req, res);
  if (!user) return;

  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }

  if (new_password.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }

  try {
    const validPassword = await bcrypt.compare(current_password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    const passwordHash = await bcrypt.hash(new_password, 10);
    const sessionId = crypto.randomUUID();
    const sessionResult = await pool.query(
      `UPDATE family_users
       SET password_hash = $1,
           session_version = COALESCE(session_version, 0) + 1,
           active_session_id = $3,
           active_session_started_at = NOW(),
           active_session_expires_at = NOW() + ($4::text || ' hours')::interval,
           last_login_ip = $5,
           last_login_user_agent = $6,
           updated_at = NOW()
       WHERE id = $2
       RETURNING session_version`,
      [passwordHash, user.id, sessionId, FAMILY_SESSION_HOURS, getClientIp(req), req.headers['user-agent'] || null]
    );

    const token = buildFamilyToken(user, sessionResult.rows[0].session_version, sessionId);

    res.json({ message: 'Password changed successfully', token });
  } catch (error) {
    console.error('Error changing family password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/admin/all', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        email,
        phone,
        note,
        status,
        session_version,
        active_session_id IS NOT NULL
          AND active_session_expires_at IS NOT NULL
          AND active_session_expires_at > NOW() AS has_active_session,
        active_session_started_at,
        active_session_expires_at,
        last_login_ip,
        last_login_user_agent,
        created_at,
        approved_at
      FROM family_users
      ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching family users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/admin/:id/logout', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE family_users
       SET session_version = COALESCE(session_version, 0) + 1,
           active_session_id = NULL,
           active_session_started_at = NULL,
           active_session_expires_at = NULL,
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, name, email, status`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Family user not found' });
    }

    res.json({
      message: 'Family user logged out successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Error forcing family user logout:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/admin/:id/status', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const result = await pool.query(
      `UPDATE family_users
       SET status = $1::varchar,
           approved_at = CASE WHEN $1::varchar = 'approved' THEN NOW() ELSE approved_at END,
           session_version = CASE
             WHEN $1::varchar != 'approved' THEN COALESCE(session_version, 0) + 1
             ELSE session_version
           END,
           active_session_id = CASE WHEN $1::varchar != 'approved' THEN NULL ELSE active_session_id END,
           active_session_started_at = CASE WHEN $1::varchar != 'approved' THEN NULL ELSE active_session_started_at END,
           active_session_expires_at = CASE WHEN $1::varchar != 'approved' THEN NULL ELSE active_session_expires_at END,
           updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, email, phone, note, status, created_at, approved_at`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Family user not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating family user status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/admin/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('DELETE FROM family_users WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Family user not found' });
    }

    res.json({ message: 'Family user deleted successfully' });
  } catch (error) {
    console.error('Error deleting family user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
