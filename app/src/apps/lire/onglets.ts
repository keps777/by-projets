// Les deux sections de l'application.
export type Section = 'lectures' | 'notes';
const SECTIONS: { id: Section; href: string; label: string }[] = [
  { id: 'lectures', href: '/lire', label: 'Mes lectures' },
  { id: 'notes', href: '/lire/notes', label: 'Mes notes' }
];
export const onglets = (actif: Section) => SECTIONS.map((s) => ({ href: s.href, label: s.label, actif: s.id === actif }));
