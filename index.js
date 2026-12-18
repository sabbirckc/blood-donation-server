import { env } from './src/config/env.js';
import { connectToMongoDB } from './src/config/db.js';
import { createApp } from './src/app.js';

async function bootstrap() {
  try {
    await connectToMongoDB();
  } catch (error) {
    console.error('[Server] Starting despite initial MongoDB connection warning:', error.message);
  }

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`[Server] Blood Donation API running on port ${env.PORT}`);
  });
}

bootstrap();
