export const onglets = (actif: 'agents' | 'episodes') => [
  { href: '/agents', label: 'Agents', actif: actif === 'agents' },
  { href: '/agents/episodes', label: 'Épisodes', actif: actif === 'episodes' }
];
