import { env } from './src/config/env.js';
import { connectToMongoDB } from './src/config/db.js';
import { createApp } from './src/app.js';

const app = createApp();

if (!process.env.VERCEL) {
  connectToMongoDB()
    .catch((error) => {
      console.error('[Server] Starting despite initial MongoDB warning:', error.message);
    })
    .finally(() => {
      app.listen(env.PORT, () => {
        console.log(`[Server] Blood Donation API running on port ${env.PORT}`);
      });
    });
}

export default app;
