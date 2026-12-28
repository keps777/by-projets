export const onglets = (actif: 'jour' | 'lire' | 'livres' | 'cahier') => [
  { href: '/ma-bible', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/ma-bible/lire', label: 'Lire', actif: actif === 'lire' },
  { href: '/ma-bible/livres', label: 'Livres', actif: actif === 'livres' },
  { href: '/ma-bible/cahier', label: 'Cahier', actif: actif === 'cahier' }
];
