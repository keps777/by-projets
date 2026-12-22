export const onglets = (actif: 'prier' | 'sujets' | 'jusquici' | 'eux') => [
  { href: '/priere', label: 'Prier', actif: actif === 'prier' },
  { href: '/priere/sujets', label: 'Sujets', actif: actif === 'sujets' },
  { href: '/priere/jusquici', label: 'Jusqu’ici', actif: actif === 'jusquici' },
  { href: '/priere/eux', label: 'Avec eux', actif: actif === 'eux' }
];
