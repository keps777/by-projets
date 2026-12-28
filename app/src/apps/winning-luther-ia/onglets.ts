export const BASE = '/winning-luther-ia';
export type Onglet = 'semaine' | 'personnes' | 'rendezvous' | 'parcours';

export const onglets = (actif: Onglet) => [
  { href: BASE, label: 'Semaine', actif: actif === 'semaine' },
  { href: `${BASE}/personnes`, label: 'Personnes', actif: actif === 'personnes' },
  { href: `${BASE}/rendez-vous`, label: 'Rendez-vous', actif: actif === 'rendezvous' },
  { href: `${BASE}/parcours`, label: 'Parcours', actif: actif === 'parcours' }
];
