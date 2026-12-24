import type { DemoAccount } from './accounts';
import type { DemoClient } from './clients';

export type DemoRequestStatus = 'NEW' | 'SCHEDULED' | 'WORK_COMPLETE' | 'CLOSED' | 'CANCELLED';
export type DemoVisitStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface DemoRequest {
  readonly id: string;
  readonly clientId: DemoClient['id'];
  readonly title: string;
  readonly description: string;
  /** Illustrative category, not a finalized business category list. */
  readonly category: string;
  readonly status: DemoRequestStatus;
  readonly submittedAt: string;
  readonly updatedAt: string;
}

export interface DemoVisit {
  readonly id: string;
  readonly requestId: DemoRequest['id'];
  readonly technicianAccountId: DemoAccount['id'];
  readonly startsAt: string;
  readonly endsAt: string;
  readonly status: DemoVisitStatus;
}

// Presentation labels used by the reference layouts; they are not extra workflow states.
// The design's "In progress" sample remains SCHEDULED per SPEC.md.
export const demoRequestStatusLabels: Readonly<Record<DemoRequestStatus, string>> = {
  NEW: 'New',
  SCHEDULED: 'Scheduled',
  WORK_COMPLETE: 'Awaiting review',
  CLOSED: 'Completed',
  CANCELLED: 'Cancelled',
};

// Complete fixture set: 4 new requests, 3 awaiting review, 6 visits on Dec 16.
// UI previews may show a subset; calculate totals from these records rather than visible rows.
export const demoRequests: readonly DemoRequest[] = [
  {
    id: 'request-elena-wifi',
    clientId: 'client-elena-vance',
    title: 'Mesh Wi-Fi drops in upstairs office',
    description: 'Mesh Wi-Fi drops in upstairs office. Please check the setup during a home visit.',
    category: 'Wi-Fi',
    status: 'NEW',
    submittedAt: '2026-12-16T15:00:00Z',
    updatedAt: '2026-12-16T15:00:00Z',
  },
  {
    id: 'request-marcus-printer',
    clientId: 'client-marcus-alvarez',
    title: 'Wireless printer offline on MacBook Air',
    description:
      'Wireless printer offline on MacBook Air. Please check the setup during a home visit.',
    category: 'Printers',
    status: 'WORK_COMPLETE',
    submittedAt: '2026-12-12T15:00:00Z',
    updatedAt: '2026-12-15T22:00:00Z',
  },
  {
    id: 'request-priya-audio',
    clientId: 'client-priya-nair',
    title: 'Smart TV and soundbar HDMI ARC audio setup',
    description:
      'Smart TV and soundbar HDMI ARC audio setup. Please check the setup during a home visit.',
    category: 'Home entertainment',
    status: 'SCHEDULED',
    submittedAt: '2026-12-14T15:00:00Z',
    updatedAt: '2026-12-14T15:00:00Z',
  },
  {
    id: 'request-arthur-backup',
    clientId: 'client-arthur-pendelton',
    title: 'Slow iMac & external backup drive check',
    description:
      'Slow iMac & external backup drive check. Please check the setup during a home visit.',
    category: 'Computers',
    status: 'NEW',
    submittedAt: '2026-12-15T15:00:00Z',
    updatedAt: '2026-12-15T15:00:00Z',
  },
  {
    id: 'request-nadia-router',
    clientId: 'client-nadia-kowalski',
    title: 'Home router firmware & password reset',
    description:
      'Home router firmware & password reset. Please check the setup during a home visit.',
    category: 'Wi-Fi',
    status: 'WORK_COMPLETE',
    submittedAt: '2026-12-11T15:00:00Z',
    updatedAt: '2026-12-15T22:00:00Z',
  },
  {
    id: 'request-samuel-doorbell',
    clientId: 'client-samuel-osei',
    title: 'Doorbell camera keeps disconnecting from 2.4 GHz network',
    description:
      'Doorbell camera keeps disconnecting from 2.4 GHz network. Please check the setup during a home visit.',
    category: 'Smart home',
    status: 'SCHEDULED',
    submittedAt: '2026-12-13T15:00:00Z',
    updatedAt: '2026-12-13T15:00:00Z',
  },
  {
    id: 'request-claire-desktop',
    clientId: 'client-claire-bennett',
    title: 'New desktop monitor & docking station cable setup',
    description:
      'New desktop monitor & docking station cable setup. Please check the setup during a home visit.',
    category: 'Computers',
    status: 'SCHEDULED',
    submittedAt: '2026-12-14T15:00:00Z',
    updatedAt: '2026-12-14T15:00:00Z',
  },
  {
    id: 'request-david-storage',
    clientId: 'client-david-kim',
    title: 'Home NAS backup drive alert & storage check',
    description:
      'Home NAS backup drive alert & storage check. Please check the setup during a home visit.',
    category: 'Backup',
    status: 'SCHEDULED',
    submittedAt: '2026-12-15T15:00:00Z',
    updatedAt: '2026-12-15T15:00:00Z',
  },
  {
    id: 'request-elena-printer',
    clientId: 'client-elena-vance',
    title: "Laptop won't connect to home printer",
    description:
      "Laptop won't connect to home printer. Please check the setup during a home visit.",
    category: 'Printers',
    status: 'SCHEDULED',
    submittedAt: '2026-12-14T15:00:00Z',
    updatedAt: '2026-12-14T15:00:00Z',
  },
  {
    id: 'request-elena-tablet',
    clientId: 'client-elena-vance',
    title: 'Tablet email sync & cloud backup check',
    description:
      'Tablet email sync & cloud backup check. Please check the setup during a home visit.',
    category: 'Backup',
    status: 'CLOSED',
    submittedAt: '2026-11-28T15:00:00Z',
    updatedAt: '2026-11-30T22:00:00Z',
  },
  {
    id: 'request-rosa-wifi',
    clientId: 'client-rosa-martinez',
    title: 'Guest Wi-Fi network setup',
    description: 'Guest Wi-Fi network setup. Please check the setup during a home visit.',
    category: 'Wi-Fi',
    status: 'NEW',
    submittedAt: '2026-12-16T15:00:00Z',
    updatedAt: '2026-12-16T15:00:00Z',
  },
  {
    id: 'request-henry-email',
    clientId: 'client-henry-wilson',
    title: 'Email account setup on new laptop',
    description: 'Email account setup on new laptop. Please check the setup during a home visit.',
    category: 'Computers',
    status: 'NEW',
    submittedAt: '2026-12-15T15:00:00Z',
    updatedAt: '2026-12-15T15:00:00Z',
  },
  {
    id: 'request-amina-backup',
    clientId: 'client-amina-hassan',
    title: 'Restore automatic photo backups',
    description: 'Restore automatic photo backups. Please check the setup during a home visit.',
    category: 'Backup',
    status: 'WORK_COMPLETE',
    submittedAt: '2026-12-10T15:00:00Z',
    updatedAt: '2026-12-15T22:00:00Z',
  },
  {
    id: 'request-leo-tv',
    clientId: 'client-leo-turner',
    title: 'Streaming apps fail to load on living room TV',
    description:
      'Streaming apps fail to load on living room TV. Please check the setup during a home visit.',
    category: 'Home entertainment',
    status: 'SCHEDULED',
    submittedAt: '2026-12-14T15:00:00Z',
    updatedAt: '2026-12-14T15:00:00Z',
  },
  {
    id: 'request-rosa-tablet',
    clientId: 'client-rosa-martinez',
    title: 'Connect tablet to wireless printer',
    description: 'Connect tablet to wireless printer. Please check the setup during a home visit.',
    category: 'Printers',
    status: 'SCHEDULED',
    submittedAt: '2026-12-12T15:00:00Z',
    updatedAt: '2026-12-12T15:00:00Z',
  },
  {
    id: 'request-henry-camera',
    clientId: 'client-henry-wilson',
    title: 'Configure outdoor camera notifications',
    description:
      'Configure outdoor camera notifications. Please check the setup during a home visit.',
    category: 'Smart home',
    status: 'SCHEDULED',
    submittedAt: '2026-12-13T15:00:00Z',
    updatedAt: '2026-12-13T15:00:00Z',
  },
];

export const demoEmptyRequests: readonly DemoRequest[] = [];

// Visits are separate so a request can support multiple visits without changing its shape.
export const demoVisits: readonly DemoVisit[] = [
  {
    id: 'visit-samuel-doorbell',
    requestId: 'request-samuel-doorbell',
    technicianAccountId: 'account-devon-brooks',
    startsAt: '2026-12-16T15:30:00Z',
    endsAt: '2026-12-16T16:30:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 'visit-priya-audio',
    requestId: 'request-priya-audio',
    technicianAccountId: 'account-devon-brooks',
    startsAt: '2026-12-16T17:30:00Z',
    endsAt: '2026-12-16T18:30:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 'visit-claire-desktop',
    requestId: 'request-claire-desktop',
    technicianAccountId: 'account-devon-brooks',
    startsAt: '2026-12-16T20:30:00Z',
    endsAt: '2026-12-16T21:30:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 'visit-leo-tv',
    requestId: 'request-leo-tv',
    technicianAccountId: 'account-jordan-patel',
    startsAt: '2026-12-16T15:00:00Z',
    endsAt: '2026-12-16T16:00:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 'visit-rosa-tablet',
    requestId: 'request-rosa-tablet',
    technicianAccountId: 'account-jordan-patel',
    startsAt: '2026-12-16T17:00:00Z',
    endsAt: '2026-12-16T18:00:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 'visit-henry-camera',
    requestId: 'request-henry-camera',
    technicianAccountId: 'account-jordan-patel',
    startsAt: '2026-12-16T20:00:00Z',
    endsAt: '2026-12-16T21:00:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 'visit-david-storage',
    requestId: 'request-david-storage',
    technicianAccountId: 'account-devon-brooks',
    startsAt: '2026-12-17T16:00:00Z',
    endsAt: '2026-12-17T17:00:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 'visit-elena-printer',
    requestId: 'request-elena-printer',
    technicianAccountId: 'account-jordan-patel',
    startsAt: '2026-12-17T16:00:00Z',
    endsAt: '2026-12-17T17:00:00Z',
    status: 'SCHEDULED',
  },
  {
    id: 'visit-elena-tablet',
    requestId: 'request-elena-tablet',
    technicianAccountId: 'account-devon-brooks',
    startsAt: '2026-11-30T16:00:00Z',
    endsAt: '2026-11-30T17:00:00Z',
    status: 'COMPLETED',
  },
  {
    id: 'visit-marcus-printer',
    requestId: 'request-marcus-printer',
    technicianAccountId: 'account-devon-brooks',
    startsAt: '2026-12-15T15:00:00Z',
    endsAt: '2026-12-15T16:00:00Z',
    status: 'COMPLETED',
  },
  {
    id: 'visit-nadia-router',
    requestId: 'request-nadia-router',
    technicianAccountId: 'account-jordan-patel',
    startsAt: '2026-12-15T15:00:00Z',
    endsAt: '2026-12-15T16:00:00Z',
    status: 'COMPLETED',
  },
  {
    id: 'visit-amina-backup',
    requestId: 'request-amina-backup',
    technicianAccountId: 'account-jordan-patel',
    startsAt: '2026-12-15T19:00:00Z',
    endsAt: '2026-12-15T20:00:00Z',
    status: 'COMPLETED',
  },
];
