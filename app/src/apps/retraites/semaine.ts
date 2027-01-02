// L'accueil de « Retraites » se lit à la semaine (spec §39.9). Fonctions pures.
import { ajouterJours, dernierDuMois, lundiDe, premierDuMois } from '@core/dates.ts';
import type { Jour, Mois } from '@core/types.ts';
import { pourcent } from '../commun/accueil/mois.ts';
import { secondes } from './cours.ts';
import { duree } from './logique.ts';
import type { Retraite } from './modele.ts';

/** Le temps vécu d'une retraite : le chrono (chaque bloc au plus à sa durée), sinon le programme d'une retraite close. */
export function vecues(r: Retraite, maintenant: number): number {
  if (r.cours) return secondes(r, maintenant, undefined, true);
  return r.close ? duree(r.blocs) * 60 : 0;
}

export const dansLaSemaine = (r: Retraite, lundi: Jour): boolean => r.jour >= lundi && r.jour <= ajouterJours(lundi, 6);

/** Temps en retraite et retraites closes d'une semaine. */
export function bilanSemaine(liste: Retraite[], lundi: Jour, maintenant: number): { secondes: number; faites: number } {
  const ici = liste.filter((r) => dansLaSemaine(r, lundi));
  return { secondes: ici.reduce((s, r) => s + vecues(r, maintenant), 0), faites: ici.filter((r) => r.close).length };
}

/** Temps vécu par jour de début. */
export function parJour(liste: Retraite[], maintenant: number): Map<Jour, number> {
  const m = new Map<Jour, number>();
  for (const r of liste) {
    const s = vecues(r, maintenant);
    if (s > 0) m.set(r.jour, (m.get(r.jour) ?? 0) + s);
  }
  return m;
}

/** Les semaines d'un mois : celles dont le dimanche tombe dans ce mois, données par leur lundi. */
export function semainesDuMois(mois: Mois): Jour[] {
  const sortie: Jour[] = [];
  for (let l = lundiDe(premierDuMois(mois)); ajouterJours(l, 6) <= dernierDuMois(mois); l = ajouterJours(l, 7)) sortie.push(l);
  return sortie;
}

export interface Objectif { minutes: number; depuis: Jour }

/** La complétude de l'objectif de la semaine sur un mois ; null si aucune semaine du mois n'est concernée. */
export function completion(liste: Retraite[], o: Objectif, mois: Mois, maintenant: number) {
  const semaines = semainesDuMois(mois).filter((l) => l >= lundiDe(o.depuis));
  if (!semaines.length) return null;
  const temps = semaines.map((l) => bilanSemaine(liste, l, maintenant).secondes);
  const fait = temps.reduce((s, t) => s + t, 0), cible = o.minutes * 60 * semaines.length;
  return { fait, cible, atteintes: temps.filter((t) => t >= o.minutes * 60).length, semaines: semaines.length, pct: pourcent(fait, cible) };
}
