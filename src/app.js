import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { connectToMongoDB } from './config/db.js';
import usersRoutes from './modules/users/users.routes.js';
import donationRequestsRoutes from './modules/donation-requests/donation-requests.routes.js';
import fundingRoutes from './modules/funding/funding.routes.js';
import statsRoutes from './modules/stats/stats.routes.js';
import chatbotRoutes from './modules/chatbot/chatbot.routes.js';
import contactRoutes from './modules/contact/contact.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

export function createApp() {
  const app = express();

  const corsOptions = {
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (
        env.CLIENT_URLS.includes(normalized) ||
        env.CLIENT_URLS.includes('*') ||
        normalized.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };

  app.use(cors(corsOptions));
  app.options('/{*splat}', cors(corsOptions));

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Ensure MongoDB connection is ready on serverless cold starts (e.g. Vercel)
  app.use(async (_req, _res, next) => {
    try {
      await connectToMongoDB();
      next();
    } catch (err) {
      next(err);
    }
  });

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
      clientUrl: env.CLIENT_URL,
      jwksUrl: `${env.CLIENT_URL}/api/auth/jwks`,
      timestamp: new Date().toISOString(),
    });
  });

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
