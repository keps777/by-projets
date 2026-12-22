export const onglets = (actif: 'jour' | 'projets' | 'cahier' | 'bible') => [
  { href: '/rdqd', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/rdqd/projets', label: 'Projets', actif: actif === 'projets' },
  { href: '/rdqd/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/rdqd/bible', label: 'Parcours', actif: actif === 'bible' }
];
