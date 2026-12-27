import { base } from './magasin.ts';
export const onglets = (actif: 'jour' | 'connaitre' | 'promesses' | 'moments') => [
  { href: base(), label: 'Aujourd’hui', actif: actif === 'jour' },
  { href: `${base()}/connaitre`, label: 'Connaître', actif: actif === 'connaitre' },
  { href: `${base()}/promesses`, label: 'Promesses', actif: actif === 'promesses' },
  { href: `${base()}/moments`, label: 'Moments', actif: actif === 'moments' }
];
