const crypto = require('crypto');
require('dotenv').config();

const SECRET = process.env.ADMIN_TOKEN_SECRET || 'dev-secret-change-me';

/**
 * Very small, dependency-free "token" scheme.
 * The token is an HMAC of the word "admin" + an issue timestamp, so it can
 * be verified without a database lookup and expires after 12 hours.
 */
function issueToken() {
  const issuedAt = Date.now().toString();
  const signature = crypto
    .createHmac('sha256', SECRET)
    .update(`admin:${issuedAt}`)
    .digest('hex');
  return Buffer.from(`${issuedAt}.${signature}`).toString('base64');
}

function verifyToken(token) {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const [issuedAt, signature] = decoded.split('.');
    const expected = crypto
      .createHmac('sha256', SECRET)
      .update(`admin:${issuedAt}`)
      .digest('hex');

    if (expected !== signature) return false;

    const twelveHours = 12 * 60 * 60 * 1000;
    if (Date.now() - Number(issuedAt) > twelveHours) return false;

    return true;
  } catch (err) {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token || !verifyToken(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please log in as admin.' });
  }
  next();
}

module.exports = { issueToken, verifyToken, requireAdmin };
