export type Section = 'auj' | 'projets' | 'cahier' | 'parcours';
const SECTIONS: { id: Section; href: string; label: string }[] = [
  { id: 'auj', href: '/jeuner', label: 'Aujourd’hui' },
  { id: 'projets', href: '/jeuner/projets', label: 'Projets' },
  { id: 'cahier', href: '/jeuner/cahier', label: 'Cahier' },
  { id: 'parcours', href: '/jeuner/parcours', label: 'Parcours' }
];
export const onglets = (actif: Section) => SECTIONS.map((s) => ({ href: s.href, label: s.label, actif: s.id === actif }));
