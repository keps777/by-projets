// Le premier lancement : la paie en cours est-elle entière, ou déjà entamée ?
import type { Jour } from '@core/types.ts';
import { periodeDe } from './paie.ts';

export interface Entree {
  /** La paie à confirmer en premier. */
  premiere: Jour;
  /** La paie entamée, si l'on s'installe entre deux paies. */
  entamee: Jour | null;
}

export function entree(ref: Jour, aujourdhui: Jour): Entree {
  const p = periodeDe(ref, aujourdhui);
  return p.debut === aujourdhui ? { premiere: aujourdhui, entamee: null } : { premiere: p.suivante, entamee: p.debut };
}
