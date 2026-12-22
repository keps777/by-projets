export const onglets = (actif: 'jour' | 'projets' | 'cahier' | 'parcours') => [
  { href: '/winning-famille', label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: '/winning-famille/chemins', label: 'Projets', actif: actif === 'projets' },
  { href: '/winning-famille/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/winning-famille/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
