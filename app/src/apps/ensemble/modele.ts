// « Ensemble » (spec §40) : les formes des données, rangées en fiches `ensemble:`.
import type { Jour } from '@core/types.ts';

export interface Promesse { id: string; texte: string; fait?: Jour }
export interface Personne {
  id: string; nom: string; cree: Jour;
  /** Jour de rendez-vous : 0 = lundi … 6 = dimanche. */
  jour?: number;
  tel?: string;
  promesses: Promesse[];
}

export interface Sujet {
  id: string; texte: string;
  /** Le point précis à demander. */
  detail?: string;
  /** Identifiants des personnes concernées. */
  pour: string[];
  echeance?: Jour; cree: Jour;
  /** Les jours où il a été prié. */
  prie: Jour[];
  exauce?: Jour; reponse?: string;
  /** Jour où l'on a rendu grâce ensemble. */
  merci?: Jour;
}

/** Un temps de prière à plusieurs, terminé. */
export interface Seance {
  id: string; jour: Jour; /** Minutes depuis minuit. */ debut: number; secondes: number;
  avec: string[]; sujets: string[]; projets: string[];
  /** La saisie du temps au point PWO (absente tant qu'il n'est pas noté). */
  saisie?: string;
}

export const GENRES = [{ id: 'parole', nom: 'Parole', lu: 'Reçu' }, { id: 'pensee', nom: 'Pensée', lu: 'Pensée' }, { id: 'image', nom: 'Image', lu: 'Image' }, { id: 'reponse', nom: 'Réponse', lu: 'Réponse' }] as const;
export type Genre = (typeof GENRES)[number]['id'];
export interface Page { id: string; genre: Genre; texte: string; sujet?: string; jour: Jour; heure: number }

export interface Signe { id: string; jour: Jour; /** Jour du chemin. */ n: number; qui: string; texte: string }
interface Base { id: string; nom: string; cree: Jour; avec: string[]; groupe?: string }
export interface ProjetJours extends Base { type: 'jours'; jours: number; faits: Jour[]; signes: Signe[] }
export interface Heure { qui: string; priee: boolean }
export interface ProjetChaine extends Base { type: 'chaine'; debut: Jour; heure: number; heures: number; prises: Record<string, Heure> }
export interface Invite { nom: string; oui: boolean }
export interface ProjetVeille extends Base { type: 'veille'; jour: Jour; de: string; a: string; invites: Invite[] }
export type Projet = ProjetJours | ProjetChaine | ProjetVeille;
export const SORTES = [{ id: 'jours', nom: 'N jours' }, { id: 'chaine', nom: 'Chaîne de prière' }, { id: 'veille', nom: 'Veille' }] as const;

export const TOURS = [3, 5, 10, 0] as const;
/** `tour` : minutes par tour ; 0 = sans minuteur. */
export interface Reglages { tour: number }
export const REGLAGES: Reglages = { tour: 5 };
