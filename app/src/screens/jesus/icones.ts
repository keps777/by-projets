// Les 4 icônes du dock qui écrivent « JESUS » (spec §45). Chacune ouvre Luther Life à un endroit.
// Sans dépendance : lu aussi par vite.config.ts et le service worker.
export interface IconeJesus { id: 'je' | 's1' | 'u' | 's2'; lettres: 'JE' | 'S' | 'U'; nom: string; cible: string }

/** Dans l'ordre du dock, de gauche à droite. */
export const ICONES_JESUS: IconeJesus[] = [
  { id: 'je', lettres: 'JE', nom: 'Aujourd’hui', cible: '/aujourdhui' },
  { id: 's1', lettres: 'S', nom: 'Projets', cible: '/projets' },
  { id: 'u', lettres: 'U', nom: 'Rapports', cible: '/rapports' },
  { id: 's2', lettres: 'S', nom: 'Mes apps', cible: '/apps' }
];

export const estPageJesus = (chemin: string): boolean => chemin === '/jesus' || chemin.startsWith('/jesus/');

export const iconeDuChemin = (chemin: string): IconeJesus | undefined => ICONES_JESUS.find((i) => chemin.replace(/\/+$/, '') === `/jesus/${i.id}`);
