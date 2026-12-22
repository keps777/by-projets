export type Onglet = 'jour' | 'projets' | 'cahier' | 'parcours';

export const onglets = (actif: Onglet) => [
  { href: '/finances', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/finances/projets', label: 'Projets', actif: actif === 'projets' },
  { href: '/finances/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/finances/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
