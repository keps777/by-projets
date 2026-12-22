export type Onglet = 'accueil' | 'projets' | 'cahier' | 'parcours';

export const onglets = (actif: Onglet) => [
  { href: '/winning', label: 'Aujourd’hui', actif: actif === 'accueil' },
  { href: '/winning/projets', label: 'Projets', actif: actif === 'projets' },
  { href: '/winning/cahier', label: 'Cahier', actif: actif === 'cahier' },
  { href: '/winning/parcours', label: 'Parcours', actif: actif === 'parcours' }
];
