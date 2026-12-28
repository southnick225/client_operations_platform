import pg from 'pg';

const connectionString = process.env.DATABASE_URL?.trim();

if (!connectionString) {
  throw new Error('DATABASE_URL must be set to start the server.');
}

export const pool = new pg.Pool({
  connectionString,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', () => {
  console.error('An idle PostgreSQL connection failed.');
});
