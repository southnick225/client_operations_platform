import { randomBytes, scryptSync } from 'node:crypto';
import type { Client } from 'pg';
import {
  databaseCommandLock,
  databaseErrorCode,
  inTransaction,
  withDatabaseClient,
} from '../commands.js';
import {
  buildDemoHistory,
  demoAccounts,
  demoClients,
  demoRequests,
  DemoSeedError,
  fixtureUuid,
} from './demo-data.js';

const databaseName = 'client_operations_demo';

function developmentConnectionString(): string {
  if (process.env.NODE_ENV !== 'development') {
    throw new DemoSeedError('Demo commands require NODE_ENV=development.');
  }

  const url = URL.parse(process.env.DEMO_DATABASE_URL?.trim() ?? '');
  if (
    !url ||
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
    url.pathname !== `/${databaseName}` ||
    url.search ||
    url.hash
  ) {
    throw new DemoSeedError(
      `Set DEMO_DATABASE_URL to the local ${databaseName} database without URL options.`
    );
  }
  return url.href;
}

function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, 64, {
    N: 131_072,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  });
  return `scrypt$v1$131072$8$1$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

const history = buildDemoHistory();
const reportId = (visitId: string) => fixtureUuid(`report/${visitId}`);
const eventId = (event: (typeof history.events)[number]) =>
  fixtureUuid(`event/${event.requestId}/${event.status}`);

// These table names are fixed SQL identifiers. Values always use query parameters.
const seedRows = [
  ['status_events', history.events.map(eventId)],
  ['work_reports', history.reports.map((report) => reportId(report.visitId))],
  ['visits', history.visits.map((visit) => fixtureUuid(visit.id))],
  ['service_requests', demoRequests.map((request) => fixtureUuid(request.id))],
  ['users', demoAccounts.map((account) => fixtureUuid(account.id))],
  ['clients', demoClients.map((client) => fixtureUuid(client.id))],
] as const;

async function seed(client: Client) {
  let existing = 0;
  let expected = 0;
  for (const [table, ids] of seedRows) {
    const result = await client.query(`SELECT id FROM ${table} WHERE id = ANY($1::uuid[])`, [ids]);
    existing += result.rowCount ?? 0;
    expected += ids.length;
  }
  if (existing === expected) return 'Demo rows already exist.';
  if (existing > 0) throw new DemoSeedError('Partial demo data found. Run db:seed:reset first.');

  const password = process.env.DEMO_PASSWORD;
  if (!password?.trim()) throw new DemoSeedError('Set DEMO_PASSWORD to create demo users.');

  const createdAt = demoRequests.map((request) => request.submittedAt).sort()[0];
  for (const profile of demoClients) {
    await client.query(
      `INSERT INTO clients (id, name, service_address, neighborhood, created_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        fixtureUuid(profile.id),
        profile.name,
        profile.serviceAddress,
        profile.neighborhood,
        createdAt,
      ]
    );
  }

  for (const account of demoAccounts) {
    await client.query(
      `INSERT INTO users (id, email, password_hash, role, name, active, client_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        fixtureUuid(account.id),
        account.email.trim().toLowerCase(),
        hashPassword(password),
        account.role,
        account.name,
        account.active,
        account.clientId ? fixtureUuid(account.clientId) : null,
        createdAt,
      ]
    );
  }

  for (const request of demoRequests) {
    await client.query(
      `INSERT INTO service_requests
         (id, client_id, title, description, category, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        fixtureUuid(request.id),
        fixtureUuid(request.clientId),
        request.title,
        request.description,
        request.category,
        request.status,
        request.submittedAt,
        request.updatedAt,
      ]
    );
  }

  for (const visit of history.visits) {
    await client.query(
      `INSERT INTO visits
         (id, request_id, technician_user_id, starts_at, ends_at, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        fixtureUuid(visit.id),
        fixtureUuid(visit.requestId),
        fixtureUuid(visit.technicianAccountId),
        visit.startsAt,
        visit.endsAt,
        visit.status,
        visit.createdAt,
        visit.updatedAt,
      ]
    );
  }

  for (const report of history.reports) {
    await client.query(
      `INSERT INTO work_reports (id, visit_id, work_performed, minutes_spent, completed_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        reportId(report.visitId),
        fixtureUuid(report.visitId),
        report.work,
        report.minutes,
        report.completedAt,
      ]
    );
  }

  for (const event of history.events) {
    await client.query(
      `INSERT INTO status_events
         (id, request_id, actor_user_id, previous_status, new_status, note, created_at)
       VALUES ($1, $2, $3, $4, $5, 'Fictional development history', $6)`,
      [
        eventId(event),
        fixtureUuid(event.requestId),
        fixtureUuid(event.actorId),
        event.previous,
        event.status,
        event.at,
      ]
    );
  }

  return `Seeded ${expected} demo rows across six tables.`;
}

async function reset(client: Client) {
  for (const [table, ids] of seedRows) {
    await client.query(`DELETE FROM ${table} WHERE id = ANY($1::uuid[])`, [ids]);
  }
  return 'Demo rows removed.';
}

try {
  const connectionString = developmentConnectionString();
  await withDatabaseClient(connectionString, async (client) => {
    const database = await client.query<{ name: string }>('SELECT current_database() AS name');
    if (database.rows[0]?.name !== databaseName) {
      throw new DemoSeedError(`Demo commands require the ${databaseName} database.`);
    }

    const run = process.argv[2] === 'reset' ? reset : seed;
    let message = '';
    await inTransaction(client, async () => {
      await client.query('SELECT pg_advisory_xact_lock($1)', [databaseCommandLock]);
      message = await run(client);
    });
    console.log(message);
  });
} catch (error) {
  console.error(
    error instanceof DemoSeedError
      ? error.message
      : `Demo command failed${databaseErrorCode(error)}. Check database setup, conflicting rows, and migration status.`
  );
  process.exitCode = 1;
}
