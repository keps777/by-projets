// Ce que « Bâtir » garde (spec §36) : un prénom, des gestes, des réponses, des promesses, des moments, des dates.
import type { Jour } from '@core/types.ts';

/** Le lien avec la personne ; absent : la version d'origine, pour tout le monde. */
export type Genre = 'dirigeant' | 'codisciple' | 'compagne' | 'parents';
/** Dans « Mes parents et Moi » : de qui il s'agit ; absent : les deux. */
export type Qui = 'pere' | 'mere';
export interface Profil { prenom: string; genre?: Genre; tel?: string }
/** Un geste fait : une pierre du pont. */
export interface Geste { id: string; jour: Jour; texte: string }
export const THEMES = [
  { id: 'coeur', nom: 'Cœur', signe: 'main' },
  { id: 'foi', nom: 'Foi', signe: 'carnet' },
  { id: 'famille', nom: 'Famille', signe: 'cases' },
  { id: 'argent', nom: 'Argent', signe: 'dossier' },
  { id: 'avenir', nom: 'Avenir', signe: 'avion' }
] as const;
export type Theme = (typeof THEMES)[number]['id'];
/** Ce qui est noté sous une question ; `posee` : les jours où elle a été posée. */
export interface Reponse { n: number; entendu: string; moi: string; posee: Jour[] }
export interface Promesse { id: string; texte: string; cree: Jour; jour?: Jour; tenue?: Jour; reports: number }
export interface Moment { id: string; titre: string; jour?: Jour; detail: string; vecu: boolean; appris: string; cree: Jour; qui?: Qui }
export interface Date_ { id: string; titre: string; jour: Jour; annuel: boolean; geste: string }
export type Pierre =
  | { genre: 'geste' | 'promesse' | 'moment' | 'priere' | 'consigne' | 'defi'; id: string; jour: Jour; texte: string }
  | { genre: 'question'; id: string; jour: Jour; texte: string; n: number };
