import { readdir, readFile } from 'node:fs/promises';
import {
  databaseCommandLock,
  databaseErrorCode,
  inTransaction,
  withDatabaseClient,
} from './commands.js';

const migrationDirectory = new URL('../../src/db/migrations/', import.meta.url);

async function migrate(connectionString: string): Promise<void> {
  const migrations = (await readdir(migrationDirectory))
    .filter((file) => /^\d{3}_[a-z0-9_]+\.sql$/.test(file))
    .sort();

  if (migrations.length === 0) throw new Error('No SQL migrations found.');

  await withDatabaseClient(connectionString, async (client) => {
    await client.query('SELECT pg_advisory_lock($1)', [databaseCommandLock]);
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const applied = await client.query<{ filename: string }>(
      'SELECT filename FROM schema_migrations'
    );
    const appliedNames = new Set(applied.rows.map(({ filename }) => filename));

    for (const filename of migrations) {
      if (appliedNames.has(filename)) continue;
      const sql = await readFile(new URL(filename, migrationDirectory), 'utf8');
      await inTransaction(client, async () => {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [filename]);
      });
      console.log(`Applied ${filename}`);
    }
    console.log('Database migrations are up to date.');
  });
}

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
  console.error('Set DATABASE_URL to run database migrations.');
  process.exitCode = 1;
} else {
  try {
    await migrate(connectionString);
  } catch (error) {
    console.error(
      `Migration failed${databaseErrorCode(error)}. Check DATABASE_URL, SQL, and database privileges.`
    );
    process.exitCode = 1;
  }
}
