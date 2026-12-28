// « Prier » (spec §22) : les formes des données. Les champs facultatifs sont nouveaux : les anciennes fiches se lisent telles quelles.
import type { Jour } from '@core/types.ts';

export const MOMENTS = ['louange', 'repentance', 'merci', 'demandes', 'attente'] as const;
export type Moment = (typeof MOMENTS)[number];
export const NOMS_MOMENTS: Record<Moment, string> = { louange: 'Louange', repentance: 'Repentance', merci: 'Actions de grâce', demandes: 'Demandes', attente: 'Attente' };
export type Durees = Record<Moment, number>;

export interface Reglages { durees: Durees; son: boolean; noir: boolean }
export const REGLAGES: Reglages = { durees: { louange: 180, repentance: 180, merci: 360, demandes: 300, attente: 180 }, son: true, noir: false };

/** Une grâce (ligne du psaume). `heure` : minutes depuis minuit. */
export interface Ligne { cle: string; texte: string; heure?: number }

export type Rythme = 'jour' | 'semaine' | 'fois';
export const RYTHMES: { id: Rythme; nom: string }[] = [{ id: 'jour', nom: 'Chaque jour' }, { id: 'semaine', nom: 'Chaque semaine' }, { id: 'fois', nom: 'Une fois' }];
/** `qui` : « moi » ou l'identifiant d'une personne. */
export interface Sujet { id: string; texte: string; cree: Jour; porte: Jour[]; exauce?: Jour; reponse?: string; qui?: string; rythme?: Rythme }
export interface Personne { id: string; nom: string; cercle: string; pour: string; porte: Jour[] }
export const CERCLES = ['Famille', 'Frères et sœurs', 'Conducteurs', 'Disciples', 'Âmes', 'Amis', 'Autres'] as const;

/** Un bulletin de prière : des sujets à cocher chaque jour. `faits` : les sujets priés, jour par jour. */
export interface Point { id: string; texte: string }
export interface Bulletin { id: string; titre: string; cree: Jour; sujets: Point[]; faits: Record<Jour, string[]>; /** Clé du thème où il est rangé. */ theme?: string }

/** Les thèmes ajoutés, et les moments d'origine retirés. */
export interface Themes { ajoutes: { id: string; nom: string }[]; retires: Moment[] }

/** Ce qu'un temps a donné à un bulletin. */
export interface BulletinPrie { id: string; titre: string; secondes: number; pries: number }

/** Un temps de prière terminé. */
export interface Seance {
  id: string; jour: Jour; /** Minutes depuis minuit ; null si inconnue. */ debut: number | null; secondes: number;
  moments: Partial<Record<Moment, number>>; mercis: number; demandes: number; entendu: string; obeir: string;
  /** Jour où la décision a été faite. */
  obei?: Jour;
  /** La saisie du temps au point PA. */
  saisie?: string;
  bulletins?: BulletinPrie[];
  /** Le temps passé dans les thèmes ajoutés. */
  themes?: { id: string; nom: string; secondes: number }[];
}

export const DUREES_PROJET = [7, 21, 40, 90] as const;
export const MODES = ['merci', 'louange', 'demandes', 'attente'] as const;
export type Mode = (typeof MODES)[number];
export interface Projet { id: string; nom: string; jours: number; mode: Mode; cree: Jour; faits: Jour[] }
