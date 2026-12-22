export const onglets = (actif: 'jour' | 'projets' | 'cahier' | 'parcours') => [
  { href: '/actions', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/actions/projets', label: 'Projets', actif: actif === 'projets' },
  { href: '/actions/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/actions/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
