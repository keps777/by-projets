export const onglets = (actif: 'retraite' | 'passees') => [
  { href: '/retraites', label: 'Ma retraite', actif: actif === 'retraite' },
  { href: '/retraites/passees', label: 'Passées', actif: actif === 'passees' }
];
