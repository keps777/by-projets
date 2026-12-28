export const onglets = (actif: 'aujourdhui' | 'bulletins' | 'projets' | 'cahier' | 'parcours') => [
  { href: '/priere', label: 'Aujourd’hui', actif: actif === 'aujourdhui' },
  { href: '/priere/bulletins', label: 'Bulletins', actif: actif === 'bulletins' },
  { href: '/priere/projets', label: 'Projets', actif: actif === 'projets' },
  { href: '/priere/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/priere/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
