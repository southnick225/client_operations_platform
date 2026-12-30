import pg, { type Client } from 'pg';

// Shared by the migration and seed commands within each database.
export const databaseCommandLock = 214371752;

export async function withDatabaseClient(
  connectionString: string,
  run: (client: Client) => Promise<void>
): Promise<void> {
  const client = new pg.Client({ connectionString, connectionTimeoutMillis: 5_000 });
  try {
    await client.connect();
    await run(client);
  } finally {
    await client.end();
  }
}

export async function inTransaction(client: Client, run: () => Promise<void>): Promise<void> {
  await client.query('BEGIN');
  try {
    await run();
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

export function databaseErrorCode(error: unknown): string {
  if (
    error instanceof Error &&
    'code' in error &&
    typeof error.code === 'string' &&
    /^[A-Z0-9]{5}$/.test(error.code)
  ) {
    return ` (database code ${error.code})`;
  }
  return '';
}
