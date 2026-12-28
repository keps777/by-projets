// Les deux cahiers de « Prier » (spec §22) : deux livres du Carnet de Luther Life (§18), à identifiant fixe.
// Une page = un miracle, ou une action de grâce.
import { livres, type Livre } from '../../data/actions/livres.ts';

export interface Cahier { cle: 'miracles' | 'grace'; id: string; titre: string; couleur: string; /** Ce qu'est une page. */ mot: string; mots: string; nouveau: string; invite: string }

export const CAHIERS: readonly Cahier[] = [
  { cle: 'miracles', id: 'priere-miracles', titre: 'Cahier de miracles personnels', couleur: '#B5452F', mot: 'miracle', mots: 'miracles', nouveau: 'Nouveau miracle', invite: 'Chaque page, un miracle.' },
  { cle: 'grace', id: 'priere-grace', titre: 'Cahier d’actions de grâce', couleur: '#1F7A6D', mot: 'action de grâce', mots: 'actions de grâce', nouveau: 'Nouvelle action de grâce', invite: 'Chaque page, une action de grâce.' }
];
export const THEME_CAHIERS = 'Prière';

export const cahierDe = (cle: string | undefined): Cahier | undefined => CAHIERS.find((c) => c.cle === cle);
/** Le livre du cahier, s'il a déjà été commencé. */
export const livreDe = (c: Cahier): Livre | undefined => livres().find((l) => l.id === c.id);
export const compte = (c: Cahier, n: number): string => (n === 0 ? 'Pas encore de page' : `${n} ${n > 1 ? c.mots : c.mot}`);
