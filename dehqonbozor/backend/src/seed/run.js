// CLI: npm run seed  — real MongoDB'ni demo ma'lumot bilan to'ldiradi (eski ma'lumot o'chadi!)
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { seedDatabase } from './seed.js';

if (env.mongoUri === 'memory') {
  console.log('MONGO_URI=memory: server already seeds automatically on start. Nothing to do.');
  process.exit(0);
}

await connectDB();
await seedDatabase();
await disconnectDB();
console.log('✅ Done');
