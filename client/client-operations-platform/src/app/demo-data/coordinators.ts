/** Names and initials are read from the linked demo account. */
export interface DemoCoordinator {
  readonly id: string;
  readonly accountId: string;
}

export const demoCoordinators: readonly DemoCoordinator[] = [
  {
    id: 'coordinator-maya-chen',
    accountId: 'account-maya-chen',
  },
];
