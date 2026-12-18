import 'dotenv/config';

const parseOrigins = () => {
  const raw = process.env.CLIENT_URL || 'http://localhost:3000';
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
};

export const env = {
  PORT: Number(process.env.PORT) || 8000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || '',
  DB_NAME: process.env.DB_NAME || 'blood_donation_db',
  CLIENT_URLS: parseOrigins(),
  SERVER_URL: (
    process.env.BETTER_AUTH_URL ||
    process.env.SERVER_URL ||
    `http://localhost:${process.env.PORT || 8000}`
  ).replace(/\/$/, ''),
  BETTER_AUTH_SECRET:
    process.env.BETTER_AUTH_SECRET ||
    process.env.JWT_SECRET ||
    'blood-donation-dev-better-auth-secret-change-in-prod-32chars',
  JWT_SECRET:
    process.env.JWT_SECRET ||
    process.env.BETTER_AUTH_SECRET ||
    'blood-donation-dev-jwt-secret-change-in-prod',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_AI_MODEL: process.env.GEMINI_AI_MODEL || 'gemini-2.5-flash',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
};
