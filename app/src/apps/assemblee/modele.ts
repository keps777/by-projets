// Ce qu'est une assemblée de maison (spec §43) : un réglage, des rencontres, des personnes, des sujets de prière.
import type { Jour } from '@core/types.ts';

export type Etape = 'invite' | 'nouveau' | 'regulier' | 'membre' | 'sert' | 'anime';
export const ETAPES: Record<Etape, string> = {
  invite: 'Invité', nouveau: 'Nouveau', regulier: 'Régulier', membre: 'Membre', sert: 'Sert', anime: 'Prêt à animer'
};
export const LISTE_ETAPES = Object.keys(ETAPES) as Etape[];
/** « Membres » : ceux qui font partie de la maison ; les autres sont « Invités et nouveaux ». */
export const estMembre = (e: Etape): boolean => e === 'regulier' || e === 'membre' || e === 'sert' || e === 'anime';

export type Genre = 'accueil' | 'louange' | 'parole' | 'partage' | 'priere' | 'repas' | 'autre';
export const GENRES: Record<Genre, string> = {
  accueil: 'Accueil', louange: 'Louange', parole: 'Parole', partage: 'Partage', priere: 'Prière', repas: 'Repas', autre: 'Autre'
};
export const LISTE_GENRES = Object.keys(GENRES) as Genre[];

export interface Moment {
  id: string; genre: Genre; titre: string;
  /** Qui s'en charge : un prénom, « Moi », ou rien. */ qui: string;
  /** Pour la Parole : « Jean 15.1-8 ». */ passage: string;
}

export interface Rencontre {
  id: string;
  /** La date de la série qu'elle remplit (elle peut être vécue un autre jour). */
  prevu: Jour;
  jour: Jour;
  /** « 19:00 » */
  heure: string;
  lieu: string;
  programme: Moment[];
  presents: string[];
  /** Les personnes de la maison au moment où la rencontre s’est terminée : on les attendait. */
  attendus: string[];
  /** Ceux qui sont venus pour la première fois. */
  nouveaux: string[];
  /** Ce que Dieu a fait. */
  fait: string;
  decisions: number;
  baptemes: number;
  tenue: boolean;
  /** « Pas cette fois » : la date est passée sans rencontre. */
  sautee: boolean;
}

export interface Personne {
  id: string; prenom: string; etape: Etape; pas: string; depuis: Jour;
  /** Le dernier jour où j'ai pris des nouvelles après une absence. */
  rappele: Jour | null;
}

export interface Sujet { id: string; texte: string; jour: Jour; exauce: Jour | null }

export type Rythme = 1 | 2 | 4;
export const RYTHMES: Record<Rythme, string> = { 1: 'Chaque semaine', 2: 'Toutes les 2 semaines', 4: 'Toutes les 4 semaines' };

/** La deuxième assemblée : qui l'animera, où, pour quand. */
export interface Multiplication { animateur: string; lieu: string; date: Jour | ''; neeLe: Jour | null }

export interface Reglage {
  nom: string;
  /** La première date de la série. */
  debut: Jour;
  heure: string;
  lieu: string;
  semaines: Rythme;
  multiplication: Multiplication;
}

export const SANS_MULTIPLICATION: Multiplication = { animateur: '', lieu: '', date: '', neeLe: null };

export const completerRencontre = (r: Partial<Rencontre> & { id: string; jour: Jour }): Rencontre => ({
  prevu: r.jour, heure: '', lieu: '', programme: [], presents: [], attendus: [], nouveaux: [], fait: '', decisions: 0, baptemes: 0, tenue: false, sautee: false, ...r
});
