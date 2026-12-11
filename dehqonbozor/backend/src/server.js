import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { seedIfEmpty } from './seed/seed.js';

async function start() {
  const { isMemory } = await connectDB();

  // In-memory DB is empty on each start → fill with demo data
  // Xotiradagi baza har safar bo'sh — demo ma'lumot yuklaymiz
  if (isMemory || process.env.SEED_DEMO === 'true') await seedIfEmpty();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`🚀 DehqonBozor API: http://localhost:${env.port}/api/v1  [${env.nodeEnv}]`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('❌ Failed to start:', err);
  process.exit(1);
});
