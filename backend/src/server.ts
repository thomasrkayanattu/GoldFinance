import dotenv from 'dotenv';
import http from 'http';
import { connectDB } from './config/db';
import app from './app';

dotenv.config();

const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

async function start() {
  try {
    await connectDB();

    const server = http.createServer(app);

    server.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running on http://localhost:${PORT}`);
    });

    process.on('SIGINT', () => {
      // eslint-disable-next-line no-console
      console.log('\nShutting down...');
      server.close(() => process.exit(0));
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
