// Ce que « Bâtir » garde de propre à chaque lien (spec §36) : des fiches, aucune table.
import type { Jour, Mois } from '@core/types.ts';
import type { Qui } from './modele.ts';

// ---- commun : la prière. `sujet:` pour eux ou pour moi ; `prie:<jour>` : j'ai prié ce jour-là.
export interface Sujet { id: string; texte: string; pour: 'eux' | 'moi'; cree: Jour; porte: Jour[]; /** Noté par moi quand l'autre me le dit. */ luiAPrie?: Jour; exauce?: Jour; qui?: Qui }
export interface Priee { jour: Jour; texte: string }

// ---- dirigeant
export type EtatConsigne = 'a_faire' | 'en_cours' | 'faite';
export interface Consigne { id: string; texte: string; etat: EtatConsigne; cree: Jour; faite?: Jour }
/** Une question que je veux lui poser. */
export interface Demande { id: string; texte: string; cree: Jour; posee?: Jour }
/** Ce qu'il m'a dit ; `consigne` : la consigne qui en est née. */
export interface Dit { id: string; texte: string; jour: Jour; consigne?: string; qui?: Qui }

// ---- codisciple (ses marques à lui, c'est moi qui les note)
export interface Defi { id: string; texte: string; cible: number; moi: number; lui: number; releve?: Jour }
export interface Franchise { id: string; oui: Record<string, boolean>; mot: string; luiARepondu?: boolean }

// ---- future compagne
export type LivreId = 'moi' | 'elle';
export interface Livre { page: number; avant: number; jour: Jour }
export interface But { id: string; texte: string; domaine: string; cree: Jour; fait?: Jour }
export interface Limite { id: string; texte: string; semaines: Jour[] }
export interface Question { id: string; chapitre: string; texte: string; posee?: Jour; reponse: string }
export interface Lettre { id: string; jour: Jour; texte: string }
export interface Etape { id: string; texte: string; ordre: number; fait?: Jour }
export interface Mariage { cible?: Mois }
