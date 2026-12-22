export type Section = 'auj' | 'projets' | 'cahier' | 'parcours';
const SECTIONS: { id: Section; href: string; label: string }[] = [
  { id: 'auj', href: '/donner', label: 'Aujourd’hui' },
  { id: 'projets', href: '/donner/projets', label: 'Projets' },
  { id: 'cahier', href: '/donner/cahier', label: 'Cahier' },
  { id: 'parcours', href: '/donner/parcours', label: 'Parcours' }
];
export const onglets = (actif: Section) => SECTIONS.map((s) => ({ href: s.href, label: s.label, actif: s.id === actif }));
