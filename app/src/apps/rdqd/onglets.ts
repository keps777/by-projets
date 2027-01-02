export const onglets = (actif: 'jour' | 'cahier' | 'bible') => [
  { href: '/rdqd', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/rdqd/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/rdqd/bible', label: 'Parcours', actif: actif === 'bible' }
];
