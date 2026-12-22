// Les fiches de « Build disciple » (spec §32). Aucun champ sensible.
import type { Jour } from '@core/types.ts';

export const PAS = ['Assurance', 'Parole', 'Prière', 'Communion', 'Témoignage', 'Former un autre'] as const;
/** Code du point du rapport où va le temps des rencontres. */
export const CODE = 'DISCIPLES';

export interface Disciple {
  id: string; prenom: string;
  /** Celui ou celle qui l'accompagne (null : moi). */
  parent: string | null;
  depuis: Jour;
  /** Un élément par pas franchi, dans l'ordre : le jour où il l'a été (null : avant le suivi). */
  faits: (Jour | null)[];
}
export interface Lecon { id: string; pas: number; titre: string; passage: string; minutes: number; question: string }
export interface Rencontre {
  id: string; disciple: string; jour: Jour;
  /** « HH:MM » ou vide. */
  heure: string;
  lieu: string; lecon: string | null; faite: boolean; secondes: number;
}
export interface Engagement {
  id: string; disciple: string; action: string; detail: string; rythme: string;
  debut: Jour; duree: number; tenus: Jour[];
  /** Mes pas à moi : heure de prière pour lui (ou vide), jour où lui écrire (ou vide). */
  priere: string; mot: Jour | ''; motFait: boolean;
}
export interface Note { id: string; disciple: string; jour: Jour; texte: string }
export interface Projet {
  id: string; nom: string; debut: Jour;
  /** Égal à `debut` pour un événement d'un jour. */
  fin: Jour;
  /** Séances prévues (0 : sans compte) et faites. */
  total: number; faites: number; detail: string;
}

export interface Donnees { disciples: Disciple[]; lecons: Lecon[]; rencontres: Rencontre[]; engagements: Engagement[]; notes: Note[]; projets: Projet[] }
