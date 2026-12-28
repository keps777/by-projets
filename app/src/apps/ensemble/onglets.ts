export const onglets = (actif: 'aujourdhui' | 'projets' | 'cahier' | 'parcours') => [
  { href: '/ensemble', label: 'Aujourd’hui', actif: actif === 'aujourdhui' },
  { href: '/ensemble/projets', label: 'Projets', actif: actif === 'projets' },
  { href: '/ensemble/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/ensemble/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
