import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Resolution: Environment -> Ephemeral Random key + warning (TODO(security): Use KMS for production secrets)
const getJWTSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  console.warn("WARNING: JWT_SECRET env variable not set! Generating ephemeral token secret. Sessions will invalidate on server restart.");
  return crypto.randomBytes(32).toString('hex');
};

const JWT_SECRET = getJWTSecret();

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Expecting format: "Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token missing' });
  }

  jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

export { JWT_SECRET };
