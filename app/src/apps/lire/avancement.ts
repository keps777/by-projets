// Où en est un projet dont l'objectif se compte en pages ou en minutes (spec §23), en fonctions pures.
import { ajouterJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { pagesDeLaSeance, type Seance } from './logique.ts';
import { debutPeriode, objectifDe, rangPeriode, type ProjetLecture } from './memoire.ts';

/** Pages : celles des livres du projet (toutes tant qu'aucun n'est choisi). Minutes : tout le temps lu. */
export function quantiteLue(p: ProjetLecture, seances: Seance[], de: Jour, a: Jour): number {
  const livres = p.livres.filter((r): r is string => !!r);
  const dans = seances.filter((s) => s.jour >= de && s.jour <= a);
  if (objectifDe(p).unite === 'minutes') return Math.floor(dans.reduce((t, s) => t + s.temps, 0) / 60);
  if (!livres.length) return dans.reduce((t, s) => t + pagesDeLaSeance(s), 0);
  return dans.reduce((t, s) => t + livres.reduce((n, id) => n + (s.livres[id] ?? 0), 0), 0);
}

export interface Avancement { fait: number; cible: number; de: Jour; a: Jour }

/** La période en cours (la première avant le début) ; null quand l'objectif se compte en livres. */
export function avancementObjectif(p: ProjetLecture, seances: Seance[], auj: Jour): Avancement | null {
  const { nombre, unite, periode, tous } = objectifDe(p);
  if (unite === 'livres') return null;
  const k = Math.max(0, rangPeriode(p.debut, periode, tous, auj));
  const de = debutPeriode(p.debut, periode, k * tous), a = ajouterJours(debutPeriode(p.debut, periode, (k + 1) * tous), -1);
  return { fait: quantiteLue(p, seances, de, a), cible: nombre, de, a };
}

/** « cette semaine », « aujourd’hui »… */
export function periodeDite(p: ProjetLecture): string {
  const { periode, tous } = objectifDe(p);
  if (tous > 1) return 'sur la période';
  return { jour: 'aujourd’hui', semaine: 'cette semaine', mois: 'ce mois', an: 'cette année' }[periode];
}
