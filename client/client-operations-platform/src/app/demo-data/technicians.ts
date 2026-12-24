/** Names and initials are read from the linked demo account. */
export interface DemoTechnician {
  readonly id: string;
  readonly accountId: string;
}

export const demoTechnicians: readonly DemoTechnician[] = [
  {
    id: 'technician-devon-brooks',
    accountId: 'account-devon-brooks',
  },
  {
    id: 'technician-jordan-patel',
    accountId: 'account-jordan-patel',
  },
];
