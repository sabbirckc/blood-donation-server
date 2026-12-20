import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { env } from './env.js';
import { getDb, mongoClient } from './db.js';

let authInstance = null;

export function getAuth() {
  if (authInstance) return authInstance;

  const db = getDb();

  authInstance = betterAuth({
    database: mongodbAdapter(db, { client: mongoClient }),
    secret: process.env.BETTER_AUTH_SECRET || 'blood-donation-seed-secret-32-chars',
    baseURL: env.CLIENT_URL,
    trustedOrigins: env.CLIENT_URLS,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 6,
    },
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'donor',
          input: false,
        },
        status: {
          type: 'string',
          required: false,
          defaultValue: 'active',
          input: false,
        },
        bloodGroup: {
          type: 'string',
          required: false,
          defaultValue: '',
          input: true,
        },
        district: {
          type: 'string',
          required: false,
          defaultValue: '',
          input: true,
        },
        upazila: {
          type: 'string',
          required: false,
          defaultValue: '',
          input: true,
        },
      },
    },
    advanced: {
      defaultCookieAttributes: {
        sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
        secure: env.NODE_ENV === 'production',
      },
    },
  });

  return authInstance;
}
