// Les objets de « Donner » (spec §27). Les montants sont des cents canadiens.
import type { Jour } from '@core/types.ts';

export type TypeGeste = 'repas' | 'cadeau' | 'argent' | 'temps' | 'service' | 'mot';
export type Genre = 'besoin' | 'idee' | 'merci';

export interface Personne { id: string; prenom: string; lien: string }

export interface Geste {
  id: string;
  /** Personne, ou null quand elle a été retirée. */
  pour: string | null;
  quoi: TypeGeste;
  jour: Jour;
  fait: boolean;
  cents: number | null;
  precision: string;
  /** Entrée du cahier qui a fait naître le geste. */
  note: string | null;
}

export interface Entree { id: string; genre: Genre; texte: string; pour: string | null; jour: Jour }

export interface Etape { id: string; titre: string; fait: boolean }
export interface Compteur { forme: 'table' | 'objets'; libelle: string; total: number; fait: number }
export interface Projet {
  id: string;
  titre: string;
  pour: string;
  jour: Jour | null;
  etapes: Etape[];
  compteur: Compteur | null;
  budget: number | null;
  depense: number | null;
}

export const TYPES: { id: TypeGeste; nom: string; phrase: string }[] = [
  { id: 'repas', nom: 'Repas', phrase: 'Un repas' },
  { id: 'cadeau', nom: 'Cadeau', phrase: 'Un cadeau' },
  { id: 'argent', nom: 'Argent', phrase: 'Une aide' },
  { id: 'temps', nom: 'Temps', phrase: 'Du temps' },
  { id: 'service', nom: 'Service', phrase: 'Un service' },
  { id: 'mot', nom: 'Mot', phrase: 'Un mot' }
];
export const typeDe = (id: TypeGeste) => TYPES.find((t) => t.id === id) ?? TYPES[0];

export const GENRES: { id: Genre; nom: string; pluriel: string }[] = [
  { id: 'besoin', nom: 'Besoin', pluriel: 'Besoins' },
  { id: 'idee', nom: 'Idée', pluriel: 'Idées' },
  { id: 'merci', nom: 'Merci', pluriel: 'Mercis' }
];

export const LIENS = ['Pasteur', 'Responsable', 'Mentor', 'Parent', 'Ami', 'Voisin'];

export const initiale = (prenom: string): string => (prenom.trim()[0] ?? '?').toLocaleUpperCase('fr-CA');
