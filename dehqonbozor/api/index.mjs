// Vercel serverless entry: every /api/* request is handled by the Express app.
// Vercel uchun kirish nuqtasi: /api/* so'rovlarini Express ilova qayta ishlaydi.
import { createApp } from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';
import { seedIfEmpty } from '../backend/src/seed/seed.js';

const app = createApp();
let ready = null;

async function init() {
  await connectDB();
  if (process.env.SEED_DEMO === 'true') {
    await seedIfEmpty().catch((err) => console.error('seed failed:', err.message));
  }
}

export default async function handler(req, res) {
  try {
    ready ??= init();
    await ready;
  } catch (err) {
    ready = null; // retry on next request
    console.error('DB init failed:', err.message);
    return res.status(503).json({ success: false, message: "Ma'lumotlar bazasiga ulanib bo'lmadi. Keyinroq urinib ko'ring" });
  }
  return app(req, res);
}
