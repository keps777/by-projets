export type Onglet = 'jour' | 'projets' | 'cahier' | 'parcours' | null;
export const onglets = (actif: Onglet) => [
  { href: '/disciple', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/disciple/projets', label: 'Projets', actif: actif === 'projets' },
  { href: '/disciple/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/disciple/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
