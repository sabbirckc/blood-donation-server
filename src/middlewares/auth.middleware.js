import { createRemoteJWKSet, jwtVerify } from 'jose';
import { ObjectId } from 'mongodb';
import { env } from '../config/env.js';
import { getCollections } from '../config/db.js';

const JWKS = createRemoteJWKSet(new URL(`${env.CLIENT_URL}/api/auth/jwks`));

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

export async function verifyToken(req, res, next) {
  let token = req.headers.authorization;

  if (token?.startsWith('Bearer ')) {
    token = token.slice(7).trim();
  } else {
    token = null;
  }

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized: missing Bearer token' });
  }

  try {
    const { payload } = await jwtVerify(token, JWKS);

    const email = typeof payload.email === 'string' ? payload.email : null;
    const sub = typeof payload.sub === 'string' ? payload.sub : null;

    if (!email && !sub) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    const { users } = getCollections();
    let userDoc = null;

    if (email) {
      userDoc = await users.findOne({ email });
    }
    if (!userDoc && sub) {
      const queries = [{ id: sub }];
      if (ObjectId.isValid(sub)) {
        queries.push({ _id: new ObjectId(sub) });
      }
      userDoc = await users.findOne({ $or: queries });
    }

    // Sync/Create user record in database if not found yet
    if (!userDoc && email) {
      const now = new Date();
      const newDoc = {
        email,
        name: typeof payload.name === 'string' ? payload.name : '',
        image: typeof payload.image === 'string' ? payload.image : '',
        role: typeof payload.role === 'string' ? payload.role : 'donor',
        status: typeof payload.status === 'string' ? payload.status : 'active',
        bloodGroup: typeof payload.bloodGroup === 'string' ? payload.bloodGroup : '',
        district: typeof payload.district === 'string' ? payload.district : '',
        upazila: typeof payload.upazila === 'string' ? payload.upazila : '',
        createdAt: now,
        updatedAt: now,
      };
      const result = await users.insertOne(newDoc);
      userDoc = await users.findOne({ _id: result.insertedId });
    }

    if (!userDoc) {
      return res.status(401).json({ message: 'Unauthorized: user not found' });
    }

    req.user = sanitizeUser(userDoc);
    req.userDoc = userDoc;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token',
    });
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

export const verifyAdmin = requireRole('admin');
export const verifyVolunteer = requireRole('volunteer');
export const verifyDonor = requireRole('donor');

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
