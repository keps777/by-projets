export const onglets = (actif: 'auj' | 'tous' | 'parcours') => [
  { href: '/papiers', label: 'Aujourd’hui', actif: actif === 'auj' },
  { href: '/papiers/tous', label: 'Papiers', actif: actif === 'tous' },
  { href: '/papiers/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
