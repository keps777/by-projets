export type Section = 'soir' | 'nuits' | 'reglages';
const SECTIONS: { id: Section; href: string; label: string }[] = [
  { id: 'soir', href: '/dormir', label: 'Ce soir' },
  { id: 'nuits', href: '/dormir/nuits', label: 'Nuits' },
  { id: 'reglages', href: '/dormir/reglages', label: 'Réglages' }
];
export const onglets = (actif: Section) => SECTIONS.map((s) => ({ href: s.href, label: s.label, actif: s.id === actif }));
