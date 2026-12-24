export const onglets = (actif: 'semaine' | 'episodes' | 'personnes' | 'cahier') => [
  { href: '/servir', label: 'Semaine', actif: actif === 'semaine' },
  { href: '/servir/episodes', label: 'Épisodes', actif: actif === 'episodes' },
  { href: '/servir/personnes', label: 'Personnes', actif: actif === 'personnes' },
  { href: '/servir/cahier', label: 'Cahier', actif: actif === 'cahier' }
];
