// Projets de prière en fonctions pures (spec §22) : le jour courant ne recule jamais quand un jour est manqué.
import type { Jour } from '@core/types.ts';
import type { Moment, Projet } from './modele.ts';

export const jourCourant = (p: Projet, auj: Jour): number => Math.min(p.jours, p.faits.includes(auj) ? p.faits.length : p.faits.length + 1);
export const fini = (p: Projet): boolean => p.faits.length >= p.jours;

export function marquer(p: Projet, jour: Jour): Projet {
  return fini(p) || p.faits.includes(jour) ? p : { ...p, faits: [...p.faits, jour].sort() };
}

/** Coche ou décoche le jour n (1…) du chemin : un jour ajouté à la main compte pour aujourd'hui ou avant. */
export function basculerJour(p: Projet, n: number, libre: Jour): Projet {
  if (n <= p.faits.length) return { ...p, faits: p.faits.filter((_, i) => i !== n - 1) };
  return n === p.faits.length + 1 ? { ...p, faits: [...p.faits, libre] } : p;
}

/** Les projets avancés par une séance qui contient ces moments. */
export const avances = (projets: readonly Projet[], moments: readonly Moment[], jour: Jour): Projet[] =>
  projets.filter((p) => moments.includes(p.mode) && jour >= p.cree && !fini(p) && !p.faits.includes(jour)).map((p) => marquer(p, jour));
