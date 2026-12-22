export const onglets = (actif: 'aujourdhui' | 'projets' | 'cahier' | 'parcours') => [
  { href: '/winning-muslim', label: 'Aujourd’hui', actif: actif === 'aujourdhui' },
  { href: '/winning-muslim/projets', label: 'Projets', actif: actif === 'projets' },
  { href: '/winning-muslim/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/winning-muslim/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
