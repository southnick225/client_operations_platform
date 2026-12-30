import { createHash } from 'node:crypto';
import { demoAccounts } from '../../../../client/client-operations-platform/src/app/demo-data/accounts.js';
import { demoClients } from '../../../../client/client-operations-platform/src/app/demo-data/clients.js';
import { demoCoordinators } from '../../../../client/client-operations-platform/src/app/demo-data/coordinators.js';
import {
  demoRequests,
  demoVisits,
  type DemoRequestStatus,
} from '../../../../client/client-operations-platform/src/app/demo-data/requests.js';
import { demoTechnicians } from '../../../../client/client-operations-platform/src/app/demo-data/technicians.js';

export { demoAccounts, demoClients, demoRequests, demoVisits };

export class DemoSeedError extends Error {}

export function fixtureUuid(key: string): string {
  // UUIDv8 with a stable, application-specific namespace for the existing fixture slugs.
  const bytes = createHash('sha256').update(`client-operations-platform/demo/v1/${key}`).digest();
  const hex = bytes.toString('hex');
  const variant = ((bytes.readUInt8(8) & 0x3f) | 0x80).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-${variant}${hex.slice(18, 20)}-${hex.slice(20, 32)}`;
}

const visitNotes = new Map([
  [
    'visit-elena-tablet',
    { work: 'Restored tablet email sync and verified a cloud backup.', minutes: 40 },
  ],
  [
    'visit-marcus-printer',
    { work: 'Reconnected the wireless printer and printed a test page.', minutes: 35 },
  ],
  [
    'visit-nadia-router',
    { work: 'Updated the router configuration and verified wireless coverage.', minutes: 50 },
  ],
  [
    'visit-amina-backup',
    { work: 'Restored automatic photo backups and verified a new upload.', minutes: 45 },
  ],
]);

interface DemoEvent {
  requestId: string;
  actorId: string;
  previous: DemoRequestStatus | null;
  status: DemoRequestStatus;
  at: string;
}

export function buildDemoHistory() {
  const coordinatorId = demoCoordinators[0]?.accountId;
  if (
    !demoAccounts.some((account) => account.id === coordinatorId && account.role === 'COORDINATOR')
  ) {
    throw new DemoSeedError('The demo history requires a coordinator account.');
  }

  const reports: { visitId: string; completedAt: string; work: string; minutes: number }[] = [];
  const events: DemoEvent[] = [];
  for (const request of demoRequests) {
    const client = demoAccounts.find((account) => account.clientId === request.clientId);
    if (!client) throw new DemoSeedError('A demo request has no client account.');
    events.push({
      requestId: request.id,
      actorId: client.id,
      previous: null,
      status: 'NEW',
      at: request.submittedAt,
    });
    if (request.status === 'NEW') continue;
    if (!coordinatorId || request.status === 'CANCELLED') {
      throw new DemoSeedError('The demo history has an unsupported request state.');
    }

    events.push({
      requestId: request.id,
      actorId: coordinatorId,
      previous: 'NEW',
      status: 'SCHEDULED',
      at: request.submittedAt,
    });
    if (request.status === 'SCHEDULED') continue;

    const visit = demoVisits.find(
      (visit) => visit.requestId === request.id && visit.status === 'COMPLETED'
    );
    const report = visit && visitNotes.get(visit.id);
    if (!visit || !report) throw new DemoSeedError('A completed demo request needs a work report.');

    const completedAt = request.status === 'CLOSED' ? visit.endsAt : request.updatedAt;
    reports.push({ visitId: visit.id, completedAt, ...report });
    events.push({
      requestId: request.id,
      actorId: visit.technicianAccountId,
      previous: 'SCHEDULED',
      status: 'WORK_COMPLETE',
      at: completedAt,
    });
    if (request.status === 'CLOSED') {
      events.push({
        requestId: request.id,
        actorId: coordinatorId,
        previous: 'WORK_COMPLETE',
        status: 'CLOSED',
        at: request.updatedAt,
      });
    }
  }

  const visits = demoVisits.map((visit) => {
    const request = demoRequests.find((request) => request.id === visit.requestId);
    const technician = demoTechnicians.find(
      (profile) => profile.accountId === visit.technicianAccountId
    );
    const report = reports.find((report) => report.visitId === visit.id);
    if (!request || !technician || (visit.status === 'COMPLETED' && !report)) {
      throw new DemoSeedError('A demo visit is missing its request, technician, or report.');
    }
    return {
      ...visit,
      createdAt: request.submittedAt,
      updatedAt: report?.completedAt ?? request.submittedAt,
    };
  });

  return { visits, reports, events };
}
