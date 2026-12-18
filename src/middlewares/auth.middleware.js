import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { fromNodeHeaders } from 'better-auth/node';
import { env } from '../config/env.js';
import { getAuth } from '../config/auth.js';
import { getCollections } from '../config/db.js';

export function signJwtToken(user) {
  const payload = {
    userId: String(user._id || user.id),
    email: user.email,
    role: user.role || 'donor',
  };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export function sanitizeUser(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id || doc.id),
    name: doc.name || '',
    email: doc.email || '',
    avatar: doc.image || doc.avatar || '',
    bloodGroup: doc.bloodGroup || '',
    district: doc.district || '',
    upazila: doc.upazila || '',
    role: doc.role || 'donor',
    status: doc.status || 'active',
    createdAt: doc.createdAt || null,
  };
}

export async function findUserByIdentifier({ userId, email }) {
  const { users } = getCollections();

  if (email) {
    const byEmail = await users.findOne({ email });
    if (byEmail) return byEmail;
  }

  if (userId) {
    const queries = [{ id: userId }];
    if (ObjectId.isValid(userId)) {
      queries.push({ _id: new ObjectId(userId) });
    }
    const byId = await users.findOne({ $or: queries });
    if (byId) return byId;
  }

  return null;
}

export async function verifyToken(req, res, next) {
  try {
    let identifier = null;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token) {
        try {
          const decoded = jwt.verify(token, env.JWT_SECRET);
          identifier = { userId: decoded.userId, email: decoded.email };
        } catch {
          return res.status(401).json({ message: 'Invalid or expired JWT token' });
        }
      }
    }

    if (!identifier) {
      const auth = getAuth();
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });
      if (session?.user) {
        identifier = { userId: session.user.id, email: session.user.email };
      }
    }

    if (!identifier) {
      return res.status(401).json({ message: 'Unauthorized: authentication required' });
    }

    const userDoc = await findUserByIdentifier(identifier);
    if (!userDoc) {
      return res.status(401).json({ message: 'Unauthorized: user account not found' });
    }

    req.user = sanitizeUser(userDoc);
    req.userDoc = userDoc;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: requires role ${allowedRoles.join(' or ')}`,
      });
    }
    next();
  };
}

export function requireActiveUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  if (req.user.status === 'blocked') {
    return res.status(403).json({
      message: 'Your account is blocked. Blocked users cannot perform this action.',
    });
  }
  next();
}
