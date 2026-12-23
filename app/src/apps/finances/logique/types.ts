// Les données de Finances (spec §25). Tous les montants sont en cents (entiers).
import type { Jour } from '@core/types.ts';

/** 'YYYY-MM' */
export type MoisCle = string;

export interface Reglages {
  ref: Jour; paie: number; dimePct: number; offrande: number;
  /** Lisser les factures sur les paies (oui si absent). */
  lisser?: boolean;
  /** Argent déjà gardé pour les factures au départ. */
  reserve?: number;
  /** Installation entre deux paies : la période entamée. `vivre` null : la part des jours restants. */
  depart?: { paie: Jour; jour: Jour; vivre: number | null } | null;
}
export interface Enveloppe { id: string; nom: string; parPaie: number; ordre: number }
export type Rythme = 'mois' | 'paie' | 'an' | 'fois';
export interface Facture { id: string; nom: string; cents: number; rythme: Rythme; debut: Jour }
export type Genre = 'maison' | 'mariage' | 'urgence' | 'autre';
export interface Poste { id: string; nom: string; cents: number }
export interface Objectif {
  id: string; nom: string; genre: Genre; cible: number; echeance: MoisCle; deja: number;
  /** null : calculé d'après l'échéance. */
  parPaie: number | null; postes: Poste[]; ordre: number;
}
export interface Versement { id: string; objectif: string; jour: Jour; cents: number }
export interface Depense { id: string; jour: Jour; cents: number; env: string | null; libelle: string; ts: number }
/** La répartition d'une paie (figée à la validation) et la réponse du « point ». */
export interface Paie {
  jour: Jour; validee: boolean; montant: number; dime: number; offrande: number;
  objectifs: Record<string, number>; charges: number; enveloppes: Record<string, number>;
  /** Factures échues dans la période au moment de confirmer (pour la réserve). */
  echu?: number;
  changement?: string; close?: boolean;
}
export type TypeDon = 'dime' | 'offrande' | 'autre';
export interface Don { id: string; type: TypeDon; paie: Jour | null; jour: Jour; cents: number; libelle: string; revenu?: string }
/** Un autre revenu : vers une enveloppe, vers un objectif, ou non affecté. `dime` : la dîme à donner dessus. */
export interface Revenu { id: string; jour: Jour; cents: number; libelle: string; env: string | null; objectif: string | null; dime: number }
/** Déplacer d'une enveloppe à une autre, pour une période. */
export interface Virement { id: string; paie: Jour; jour: Jour; de: string; vers: string; cents: number }
export interface Dette { id: string; nom: string; cents: number; avant: Jour | null }
export interface Solde { jour: Jour; courant: number; objectifs: number; dettes: Dette[] }
