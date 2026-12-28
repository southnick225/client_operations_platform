import expressApp from './app.js';
import { pool } from './db/pool.js';

const PORT = process.env.PORT || 3000;

try {
  await pool.query('SELECT 1');
} catch {
  console.error(
    'PostgreSQL startup check failed. Verify DATABASE_URL and that PostgreSQL is running.'
  );
  process.exit(1);
}

console.log('Postgre DB connected!');

const server = expressApp.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use`);
  } else {
    console.error('Server failed to start:', error);
  }

  process.exit(1);
});
