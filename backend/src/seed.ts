import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

import { User } from './models/User';

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const adminEmail = 'admin@store.com';
  const existing = await User.findOne({ email: adminEmail });

  if (existing) {
    console.log('Admin account already exists');
  } else {
    await User.create({
      name: 'Admin',
      email: adminEmail,
      password: 'admin12345',
      role: 'admin',
    });
    console.log('Admin account created');
    console.log('  Email: admin@store.com');
    console.log('  Password: admin12345');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
