// Les données de Winning Muslim (spec §30). D'un ami, on ne garde qu'un prénom et le prochain pas.
import type { Jour } from '@core/types.ts';

export type QuestionId = 'fils' | 'bible' | 'trinite' | 'croix' | 'prophete' | 'oeuvres';

export interface Pas { pas: string; jour: Jour }

export interface Ami {
  prenom: string;
  /** Le prochain pas, en quelques mots (« Thé, puis Luc 4 »). */
  pas: string;
  jour: Jour | null;
  /** « 17:00 » ou vide. */
  heure: string;
  /** Les pas déjà faits, du plus ancien au plus récent. */
  faits: Pas[];
  /** Les jours où l'utilisateur a prié pour cet ami. */
  prie: Jour[];
  cree: Jour;
}

export interface AmiFiche extends Ami { id: string }

export interface Note {
  jour: Jour;
  /** La question qu'on m'a posée. */
  question: QuestionId | 'autre' | null;
  texte: string;
  /** Une conversation notée après coup (compte dans « conversations »). */
  rencontre: boolean;
}

export interface NoteFiche extends Note { id: string }

export interface Projet {
  titre: string;
  detail: string;
  fait: number;
  total: number | null;
  echeance: Jour | null;
}

export interface ProjetFiche extends Projet { id: string }

/** Jours où une bonne réponse a été donnée à l'entraînement, par question. */
export type Appris = Partial<Record<QuestionId, Jour[]>>;
