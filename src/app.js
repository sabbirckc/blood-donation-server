import express from 'express';
import cors from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { env } from './config/env.js';
import { getAuth } from './config/auth.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import donationRequestsRoutes from './modules/donation-requests/donation-requests.routes.js';
import fundingRoutes from './modules/funding/funding.routes.js';
import statsRoutes from './modules/stats/stats.routes.js';
import chatbotRoutes from './modules/chatbot/chatbot.routes.js';
import contactRoutes from './modules/contact/contact.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, '');
        if (env.CLIENT_URLS.includes(normalized) || env.CLIENT_URLS.includes('*')) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // BetterAuth must be mounted before express.json() so it can parse raw request bodies
  const auth = getAuth();
  app.all('/api/auth/{*splat}', toNodeHandler(auth));

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/', (_req, res) => {
    res.json({
      name: 'CrimsonPulse Blood Donation API',
      message: 'Server is running fine!',
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      message: 'Server is running fine!',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/jwt', authRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/donation-requests', donationRequestsRoutes);
  app.use('/api/funding', fundingRoutes);
  app.use('/api/stats', statsRoutes);
  app.use('/api/chatbot', chatbotRoutes);
  app.use('/api/contact', contactRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
