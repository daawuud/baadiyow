const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const familyAccess = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Family login required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', async (error, user) => {
    if (error) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    if (user.role === 'admin' || user.role === 'editor') {
      req.user = user;
      return next();
    }

    if (user.role === 'family_member') {
      try {
        const result = await pool.query(
          'SELECT id, status, session_version, active_session_id FROM family_users WHERE id = $1',
          [user.id]
        );

        if (result.rows.length === 0) {
          return res.status(403).json({ error: 'Family account no longer exists' });
        }

        if (result.rows[0].status !== 'approved') {
          return res.status(403).json({ error: 'Family account is not approved' });
        }

        if (
          result.rows[0].session_version !== user.session_version ||
          result.rows[0].active_session_id !== user.session_id
        ) {
          return res.status(403).json({ error: 'This account was logged in from another session' });
        }

        req.user = { ...user, status: result.rows[0].status };
        return next();
      } catch (dbError) {
        console.error('Error verifying family account status:', dbError);
        return res.status(500).json({ error: 'Internal server error' });
      }
    }

    return res.status(403).json({ error: 'Family account is not approved' });
  });
};

module.exports = familyAccess;
