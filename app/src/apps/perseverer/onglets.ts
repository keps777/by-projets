export const onglets = (actif: 'jour' | 'rencontres' | 'entraide' | 'cahier') => [
  { href: '/perseverer', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/perseverer/rencontres', label: 'Rencontres', actif: actif === 'rencontres' },
  { href: '/perseverer/entraide', label: 'Entraide', actif: actif === 'entraide' },
  { href: '/perseverer/cahier', label: 'Cahier', actif: actif === 'cahier' }
];
