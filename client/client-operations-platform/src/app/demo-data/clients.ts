/** Fictional profiles for layout previews; not production client records. */
export interface DemoClient {
  readonly id: string;
  readonly name: string;
  readonly serviceAddress: string;
  readonly neighborhood: string;
}

export const demoClients: readonly DemoClient[] = [
  {
    id: 'client-elena-vance',
    name: 'Elena Vance',
    serviceAddress: '76 Willow Creek Way',
    neighborhood: 'Westview',
  },
  {
    id: 'client-marcus-alvarez',
    name: 'Marcus Alvarez',
    serviceAddress: '231 Pine Hollow Rd',
    neighborhood: 'Northside',
  },
  {
    id: 'client-priya-nair',
    name: 'Priya Nair',
    serviceAddress: '1920 Cedar Ridge Dr',
    neighborhood: 'Westview',
  },
  {
    id: 'client-arthur-pendelton',
    name: 'Arthur Pendelton',
    serviceAddress: '59 Elm Terrace',
    neighborhood: 'Brookside',
  },
  {
    id: 'client-nadia-kowalski',
    name: 'Nadia Kowalski',
    serviceAddress: '624 Spruce Ave',
    neighborhood: 'Downtown',
  },
  {
    id: 'client-samuel-osei',
    name: 'Samuel Osei',
    serviceAddress: '418 Maplewood Ave, Apt 2B',
    neighborhood: 'Northside',
  },
  {
    id: 'client-claire-bennett',
    name: 'Claire Bennett',
    serviceAddress: '842 Oakcrest Ln',
    neighborhood: 'Brookside',
  },
  {
    id: 'client-david-kim',
    name: 'David Kim',
    serviceAddress: '305 Birch St',
    neighborhood: 'Downtown',
  },
  {
    id: 'client-rosa-martinez',
    name: 'Rosa Martinez',
    serviceAddress: '117 Aspen Court',
    neighborhood: 'Westview',
  },
  {
    id: 'client-henry-wilson',
    name: 'Henry Wilson',
    serviceAddress: '480 Juniper Ln',
    neighborhood: 'Northside',
  },
  {
    id: 'client-amina-hassan',
    name: 'Amina Hassan',
    serviceAddress: '902 Poplar Dr',
    neighborhood: 'Brookside',
  },
  {
    id: 'client-leo-turner',
    name: 'Leo Turner',
    serviceAddress: '68 Magnolia Way',
    neighborhood: 'Downtown',
  },
];
