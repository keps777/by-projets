// Types et bornes des jeûnes (spec §26). Des formes modérées, aucune durée libre.
import type { Jour } from '@core/types.ts';

export type Forme = 'repas' | '15h' | '18h';
export interface DefForme { nom: string; debut: number; fin: number; grand: string; detail: string }

/** Heures en minutes depuis minuit. La plus longue forme dure 12 h. */
export const FORMES: Record<Forme, DefForme> = {
  repas: { nom: 'Un repas', debut: 12 * 60, fin: 13 * 60, grand: 'Midi', detail: 'un repas donné à la prière' },
  '15h': { nom: 'Jusqu’à 15 h', debut: 6 * 60, fin: 15 * 60, grand: '15 h', detail: 'de 6 h à 15 h · eau permise' },
  '18h': { nom: 'Jusqu’à 18 h', debut: 6 * 60, fin: 18 * 60, grand: '18 h', detail: 'de 6 h à 18 h · eau permise' }
};

export const DUREE_MAX = 12 * 60;
export const DATES_MAX_SERIE = 8;
export const JOURS_MAX_SUR_SEPT = 3;

export type Rythme = 'une' | 'semaine' | 'mois';

export interface Jeune {
  id: string;
  jour: Jour;
  etape: string;
  /** Quand le jeûne a été rompu (le jour est alors « vécu »). */
  rompu: { jour: Jour; minutes: number } | null;
  /** Minutes locales des moments de prière vécus ce jour-là. */
  prieres: number[];
}

export interface Projet {
  id: string;
  intention: string;
  forme: Forme;
  /** Texte libre ; vide = seul avec Dieu. */
  avec: string;
  creeLe: Jour;
  jeunes: Jeune[];
  exauce: { jour: Jour; mot: string } | null;
}

export type Genre = 'demande' | 'recu' | 'merci';
export const GENRES: { id: Genre; nom: string; invite: string }[] = [
  { id: 'demande', nom: 'Je demande', invite: 'Seigneur, je te demande…' },
  { id: 'recu', nom: 'J’ai reçu', invite: 'J’ai reçu…' },
  { id: 'merci', nom: 'Merci', invite: 'Merci pour…' }
];

export interface Mot { id: string; jour: Jour; minutes: number; genre: Genre; texte: string; projetId: string | null }
