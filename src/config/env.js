import 'dotenv/config';

const parseOrigins = () => {
  const raw = process.env.CLIENT_URL || 'http://localhost:3000';
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
};

const clientUrls = parseOrigins();

export const env = {
  PORT: Number(process.env.PORT) || 8000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || '',
  DB_NAME: process.env.DB_NAME || 'blood_donation_db',
  CLIENT_URLS: clientUrls,
  CLIENT_URL: clientUrls[0] || 'http://localhost:3000',
  JWKS_URL: (
    process.env.JWKS_URL ||
    `${clientUrls[0] || 'http://localhost:3000'}/api/auth/jwks`
  ).trim(),
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_AI_MODEL: process.env.GEMINI_AI_MODEL || 'gemini-2.5-flash',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
};
