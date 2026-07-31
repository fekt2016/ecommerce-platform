import app from './app';
import { config } from './config';
import { connectDatabase } from './config/database';

async function start(): Promise<void> {
  try {
    await connectDatabase();
    console.log('Connected to MongoDB');
  } catch (err) {
    console.warn('MongoDB connection failed, running without database:', (err as Error).message);
  }

  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
