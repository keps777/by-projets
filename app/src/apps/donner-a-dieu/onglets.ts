export const BASE = '/donner-a-dieu';
export type Onglet = 'jour' | 'engagements' | 'annee';

export const onglets = (actif: Onglet) => [
  { href: BASE, label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: `${BASE}/engagements`, label: 'Engagements', actif: actif === 'engagements' },
  { href: `${BASE}/annee`, label: 'Mon année', actif: actif === 'annee' }
];
