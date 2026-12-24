export const onglets = (actif: 'jour' | 'connaitre' | 'promesses' | 'moments') => [
  { href: '/batir', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/batir/connaitre', label: 'Connaître', actif: actif === 'connaitre' },
  { href: '/batir/promesses', label: 'Promesses', actif: actif === 'promesses' },
  { href: '/batir/moments', label: 'Moments', actif: actif === 'moments' }
];
