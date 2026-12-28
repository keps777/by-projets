// Ce que Finances ne sait pas faire (spec §41), rangé en fiches `offrir:`. Les montants donnés n'y sont jamais copiés.
import type { Jour } from '@core/types.ts';

/** Ce qui accompagne un don de Finances. */
export interface Annotation { engagement?: string; priere?: string; temoignage?: string }

export type GenreEngagement = 'promesse' | 'projet' | 'intention';
export const GENRES: Record<GenreEngagement, string> = { promesse: 'Promesse', projet: 'Projet d’offrande', intention: 'Intention' };

export interface Engagement {
  id: string; genre: GenreEngagement; titre: string;
  /** Montant visé en cents, ou null. */
  cible: number | null;
  echeance: Jour | null; priere: string; temoignage: string;
  cree: Jour; tenu: Jour | null;
}
