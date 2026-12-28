// Calculs purs du Parcours (spec §42) : chiffres réels face aux objectifs.
import { atteint, compte, lundi, plusJours, rythme, tenue } from './logique.ts';
import { vagueDans } from './rendezvous.ts';
import { ETAPES, type Geste, type Personne, type Reglages, type RendezVous, type Semaine } from './modele.ts';

export const moisDe = (jour: string) => jour.slice(0, 7);
export function moisAvant(mois: string, n: number): string {
  const [a, m] = mois.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1 - n, 1)).toISOString().slice(0, 7);
}
export const derniersMois = (mois: string, n = 6) => Array.from({ length: n }, (_, i) => moisAvant(mois, n - 1 - i));
/** Mois pleins restant avant l'échéance (0 une fois atteinte). */
export function moisRestants(auj: string, echeance: string): number {
  const [a, m] = auj.split('-').map(Number), [b, n] = echeance.split('-').map(Number);
  return Math.max(0, (b - a) * 12 + (n - m));
}
/** Combien de personnes ont atteint au moins chaque étape. */
export const chemin = (l: Personne[]) => ETAPES.map((e) => ({ ...e, n: l.filter((p) => atteint(p, e.cle)).length }));
/** Gestes cochés dans le mois, toutes semaines confondues. */
export const duMois = (semaines: Semaine[], g: Geste, mois: string) =>
  semaines.reduce((n, s) => n + compte({ [g]: (s[g] ?? []).filter((c) => moisDe(c.jour) === mois) }, g), 0);
export const ateliersDuMois = (l: RendezVous[], mois: string) => l.filter((r) => r.sorte === 'atelier' && r.tenu && moisDe(r.jour) === mois).length;
/** Les n dernières semaines (la courante à la fin) : tenue ou non. */
export function regularite(semaines: Map<string, Semaine>, l: RendezVous[], r: Reglages, auj: string, n = 8) {
  return Array.from({ length: n }, (_, i) => {
    const lun = plusJours(lundi(auj), -7 * (n - 1 - i));
    return { lundi: lun, tenue: tenue(rythme(semaines.get(lun) ?? {}, r, vagueDans(l, lun))) };
  });
}
