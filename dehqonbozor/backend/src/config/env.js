// Centralized environment config / Barcha sozlamalar bir joyda
import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV || 'development';

export const env = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  port: Number(process.env.PORT) || 5050,
  // MONGODB_URI is what Vercel's MongoDB Atlas integration sets automatically
  mongoUri: process.env.MONGO_URI || process.env.MONGODB_URI || 'memory',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  serveClient: process.env.SERVE_CLIENT === 'true',
};

// Production'da zaif sozlamalar bilan ishga tushmaslik
if (env.isProd) {
  if (!process.env.JWT_SECRET || env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set (min 32 chars) in production');
  }
}
// MONGO_URI=memory in production is rejected in db.js, so the API answers 503 instead of crashing
