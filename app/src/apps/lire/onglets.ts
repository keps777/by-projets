// Les cinq sections de l'application.
export type Section = 'auj' | 'livres' | 'projets' | 'carnet' | 'moi';
const SECTIONS: { id: Section; href: string; label: string }[] = [
  { id: 'auj', href: '/lire', label: 'Aujourd’hui' },
  { id: 'livres', href: '/lire/livres', label: 'Livres' },
  { id: 'projets', href: '/lire/projets', label: 'Projets' },
  { id: 'carnet', href: '/lire/carnet', label: 'Carnet' },
  { id: 'moi', href: '/lire/moi', label: 'Moi' }
];
export const onglets = (actif: Section) => SECTIONS.map((s) => ({ href: s.href, label: s.label, actif: s.id === actif }));
