export const onglets = (actif: 'prochaine' | 'personnes' | 'parcours') => [
  { href: '/assemblee', label: 'Prochaine', actif: actif === 'prochaine' },
  { href: '/assemblee/personnes', label: 'Personnes', actif: actif === 'personnes' },
  { href: '/assemblee/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
