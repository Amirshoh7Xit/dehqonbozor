import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;
let connecting = null;

async function connect() {
  let uri = env.mongoUri;
  const isMemory = uri === 'memory';

  if (isMemory && env.isProd) {
    throw new Error('MONGO_URI (yoki MONGODB_URI) production uchun sozlanmagan');
  }
  if (isMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('dehqonbozor');
    console.log('🧪 In-memory MongoDB started (data is lost on restart)');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  console.log(`✅ MongoDB connected: ${mongoose.connection.name}`);
  return { isMemory };
}

/**
 * Connect to MongoDB once and reuse the connection (important for serverless,
 * where the same instance handles many requests). MONGO_URI=memory → in-memory DB.
 * Bir marta ulanadi va ulanishni qayta ishlatadi (Vercel uchun muhim).
 * @returns {Promise<{ isMemory: boolean }>}
 */
export function connectDB() {
  if (!connecting) {
    connecting = connect().catch((err) => {
      connecting = null; // allow retry on next request
      throw err;
    });
  }
  return connecting;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
  connecting = null;
}
