// Les quatre sections de l'application.
export type Section = 'auj' | 'projets' | 'cahier' | 'parcours';
const SECTIONS: { id: Section; href: string; label: string }[] = [
  { id: 'auj', href: '/lire', label: 'Aujourd’hui' },
  { id: 'projets', href: '/lire/projets', label: 'Projets' },
  { id: 'cahier', href: '/lire/cahier', label: 'Cahier' },
  { id: 'parcours', href: '/lire/parcours', label: 'Parcours' }
];
export const onglets = (actif: Section) => SECTIONS.map((s) => ({ href: s.href, label: s.label, actif: s.id === actif }));
