// Parler : qui attend le plus, et la place de chacun autour de la table (spec §37).
import { ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

export type Cercle = 1 | 2 | 3;
export interface Proche { id: string; prenom: string; cercle: Cercle; tel: string; dernier: Jour | null; note: string }
export const CERCLES: { id: Cercle; nom: string }[] = [{ id: 1, nom: 'Très proche' }, { id: 2, nom: 'Proche' }, { id: 3, nom: 'À ne pas perdre' }];

/** Du plus longtemps sans contact au plus récent ; « jamais noté » passe avant toute date. */
export const parAttente = (liste: Proche[]): Proche[] =>
  [...liste].sort((a, b) => (a.dernier === b.dernier ? 0 : a.dernier === null ? -1 : b.dernier === null ? 1 : a.dernier < b.dernier ? -1 : 1));

/** La personne en rouge : celle qui attend le plus, sauf si elle a été contactée aujourd'hui. */
export function enRouge(liste: Proche[], jour: Jour): Proche | null {
  const p = parAttente(liste)[0];
  return p && (p.dernier === null || p.dernier < jour) ? p : null;
}

export function depuis(dernier: Jour | null, jour: Jour): string {
  if (!dernier) return 'Jamais noté';
  const n = ecartJours(dernier, jour);
  return n <= 0 ? 'Aujourd’hui' : n === 1 ? 'Hier' : `${n} jours`;
}

/** Places autour de la table (repère 392 × 310), par cercle : elles ne se chevauchent pas. */
const PLACES: Record<Cercle, [number, number][]> = {
  1: [[122, 165], [270, 170], [196, 104], [196, 218]],
  2: [[78, 100], [314, 100], [122, 236], [270, 236]],
  3: [[36, 180], [356, 182], [196, 46], [122, 48], [270, 48], [60, 250], [332, 250]]
};
const TOUS: Cercle[] = [1, 2, 3];
export interface Place { proche: Proche; x: number; y: number }

/** Chacun sur son cercle, sinon sur la place libre suivante vers l'extérieur ; `autres` : ceux qui n'entrent pas. */
export function placer(liste: Proche[]): { places: Place[]; autres: number } {
  const libres = { 1: [...PLACES[1]], 2: [...PLACES[2]], 3: [...PLACES[3]] };
  const places: Place[] = [];
  let autres = 0;
  // Les cercles d'abord servis sont les plus proches ; à cercle égal, ceux qui attendent le plus.
  for (const proche of parAttente(liste).sort((a, b) => a.cercle - b.cercle)) {
    const c = [proche.cercle, ...TOUS.filter((n) => n > proche.cercle), ...TOUS.filter((n) => n < proche.cercle)].find((n) => libres[n].length);
    const xy = c ? libres[c].shift() : undefined;
    if (xy) places.push({ proche, x: xy[0], y: xy[1] });
    else autres++;
  }
  // Dessinés du fond vers l'avant.
  return { places: places.sort((a, b) => a.y - b.y), autres };
}
