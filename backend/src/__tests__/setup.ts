import mongoose from 'mongoose';
import { beforeAll, afterAll } from 'vitest';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || '';

beforeAll(async () => {
  if (TEST_MONGODB_URI) {
    await mongoose.connect(TEST_MONGODB_URI);
  }
}, 30000);

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect();
  }
});
