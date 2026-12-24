/** Public demo identities only. These records do not authenticate users. */
export type DemoRole = 'CLIENT' | 'COORDINATOR' | 'TECHNICIAN';

interface DemoAccountProfile {
  readonly id: string;
  readonly name: string;
  readonly initials: string;
  readonly email: string;
  readonly active: boolean;
}

export type DemoAccount = DemoAccountProfile &
  (
    | { readonly role: 'CLIENT'; readonly clientId: string }
    | { readonly role: 'COORDINATOR' | 'TECHNICIAN'; readonly clientId: null }
  );

// Fixed preview clock: Wednesday, December 16, 2026 at 10 AM CST.
// This timezone is a fixture default, not a production business-timezone decision.
export const demoReferenceTime = '2026-12-16T16:00:00Z';
export const demoTimeZone = 'America/Chicago';
export const demoAccountIds = {
  coordinator: 'account-maya-chen',
  client: 'account-elena-vance',
  technician: 'account-devon-brooks',
} as const;

export const demoAccounts: readonly DemoAccount[] = [
  {
    id: 'account-elena-vance',
    name: 'Elena Vance',
    initials: 'EV',
    email: 'elena.vance@example.com',
    role: 'CLIENT',
    clientId: 'client-elena-vance',
    active: true,
  },
  {
    id: 'account-marcus-alvarez',
    name: 'Marcus Alvarez',
    initials: 'MA',
    email: 'marcus.alvarez@example.com',
    role: 'CLIENT',
    clientId: 'client-marcus-alvarez',
    active: true,
  },
  {
    id: 'account-priya-nair',
    name: 'Priya Nair',
    initials: 'PN',
    email: 'priya.nair@example.com',
    role: 'CLIENT',
    clientId: 'client-priya-nair',
    active: true,
  },
  {
    id: 'account-arthur-pendelton',
    name: 'Arthur Pendelton',
    initials: 'AP',
    email: 'arthur.pendelton@example.com',
    role: 'CLIENT',
    clientId: 'client-arthur-pendelton',
    active: true,
  },
  {
    id: 'account-nadia-kowalski',
    name: 'Nadia Kowalski',
    initials: 'NK',
    email: 'nadia.kowalski@example.com',
    role: 'CLIENT',
    clientId: 'client-nadia-kowalski',
    active: true,
  },
  {
    id: 'account-samuel-osei',
    name: 'Samuel Osei',
    initials: 'SO',
    email: 'samuel.osei@example.com',
    role: 'CLIENT',
    clientId: 'client-samuel-osei',
    active: true,
  },
  {
    id: 'account-claire-bennett',
    name: 'Claire Bennett',
    initials: 'CB',
    email: 'claire.bennett@example.com',
    role: 'CLIENT',
    clientId: 'client-claire-bennett',
    active: true,
  },
  {
    id: 'account-david-kim',
    name: 'David Kim',
    initials: 'DK',
    email: 'david.kim@example.com',
    role: 'CLIENT',
    clientId: 'client-david-kim',
    active: true,
  },
  {
    id: 'account-rosa-martinez',
    name: 'Rosa Martinez',
    initials: 'RM',
    email: 'rosa.martinez@example.com',
    role: 'CLIENT',
    clientId: 'client-rosa-martinez',
    active: true,
  },
  {
    id: 'account-henry-wilson',
    name: 'Henry Wilson',
    initials: 'HW',
    email: 'henry.wilson@example.com',
    role: 'CLIENT',
    clientId: 'client-henry-wilson',
    active: true,
  },
  {
    id: 'account-amina-hassan',
    name: 'Amina Hassan',
    initials: 'AH',
    email: 'amina.hassan@example.com',
    role: 'CLIENT',
    clientId: 'client-amina-hassan',
    active: true,
  },
  {
    id: 'account-leo-turner',
    name: 'Leo Turner',
    initials: 'LT',
    email: 'leo.turner@example.com',
    role: 'CLIENT',
    clientId: 'client-leo-turner',
    active: true,
  },
  {
    id: 'account-maya-chen',
    name: 'Maya Chen',
    initials: 'MC',
    email: 'maya.chen@example.com',
    role: 'COORDINATOR',
    clientId: null,
    active: true,
  },
  {
    id: 'account-devon-brooks',
    name: 'Devon Brooks',
    initials: 'DB',
    email: 'devon.brooks@example.com',
    role: 'TECHNICIAN',
    clientId: null,
    active: true,
  },
  {
    id: 'account-jordan-patel',
    name: 'Jordan Patel',
    initials: 'JP',
    email: 'jordan.patel@example.com',
    role: 'TECHNICIAN',
    clientId: null,
    active: true,
  },
];
