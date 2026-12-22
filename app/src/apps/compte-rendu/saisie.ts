// La saisie rapide d'un point (spec §24) : quelles mesures se règlent d'un doigt, de combien, et quel point vient ensuite.
// Fonctions pures ; l'écriture est celle de la saisie du jour des Rapports.
import type { MesureRapport } from '@core/rapport.ts';
import { formatTemps } from '@core/units.ts';
import type { Metrique, TypeMetrique } from '@core/types.ts';

const RAPIDES: TypeMetrique[] = ['temps', 'fois', 'nombre', 'montant', 'distance', 'oui_non'];
export const estRapide = (type: TypeMetrique): boolean => RAPIDES.includes(type);

export interface Pas { delta: number; libelle: string }
const pas = (deltas: number[], libelles: string[]): Pas[] => deltas.map((delta, i) => ({ delta, libelle: libelles[i] }));

/** Les quatre boutons d'une mesure, en unité de base (secondes, centimes, mètres). */
export function boutons(type: TypeMetrique, cle: string): Pas[] {
  if (type === 'temps') return pas([-300, 300, 900, 1800], ['−5', '+5', '+15', '+30 min']);
  if (type === 'montant') return pas([-500, 500, 1000, 2000], ['−5 $', '+5', '+10', '+20 $']);
  if (type === 'distance') return pas([-500, 500, 1000, 5000], ['−0,5', '+0,5', '+1', '+5 km']);
  if (cle === 'nombre:pages') return pas([-1, 1, 5, 10], ['−1', '+1', '+5', '+10']);
  return pas([-1, 1, 2, 3], ['−1', '+1', '+2', '+3']);
}

export interface Champ { nom: string; valeur: number }
const DIVISEUR: Partial<Record<TypeMetrique, [string, number]>> = { montant: ['$', 100], distance: ['km', 1000] };

/** Champs de la saisie exacte : heures, minutes, secondes pour un temps ; sinon un seul nombre. */
export function champsExacts(m: Pick<Metrique, 'type' | 'nom' | 'unite'>, base: number): Champ[] {
  if (m.type === 'temps') {
    const s = Math.round(base);
    return [{ nom: 'h', valeur: Math.floor(s / 3600) }, { nom: 'min', valeur: Math.floor((s % 3600) / 60) }, { nom: 's', valeur: s % 60 }];
  }
  const [nom, d] = DIVISEUR[m.type] ?? [m.type === 'fois' ? 'fois' : m.unite || m.nom, 1];
  return [{ nom, valeur: Math.round((base / d) * 100) / 100 }];
}

export function depuisChamps(type: TypeMetrique, valeurs: number[]): number {
  const v = valeurs.map((x) => (Number.isFinite(x) && x > 0 ? x : 0));
  if (type === 'temps') return Math.round((v[0] ?? 0) * 3600 + (v[1] ?? 0) * 60 + (v[2] ?? 0));
  return Math.round((v[0] ?? 0) * (DIVISEUR[type]?.[1] ?? 1) * 100) / 100;
}

/** Ce qu'il manque pour atteindre l'objectif du jour (0 sans objectif ou déjà atteint), arrondi à l'unité supérieure. */
export function manque(m: MesureRapport | undefined): number {
  if (!m?.attendu || m.attendu <= (m.fait ?? 0)) return 0;
  return Math.ceil(m.attendu - (m.fait ?? 0) - 1e-9);
}

export function objectifLisible(m: MesureRapport): string {
  if (m.type === 'temps') return formatTemps(m.attendu ?? 0);
  if (m.type === 'montant') return `${Math.round((m.attendu ?? 0) / 100)} $`;
  if (m.type === 'distance') return `${Math.round((m.attendu ?? 0) / 100) / 10} km`.replace('.', ',');
  const n = String(Math.round((m.attendu ?? 0) * 10) / 10).replace('.', ',');
  return `${n}/${n}`;
}

/** Le point suivant à compléter, en tournant à partir de `apres` ; null quand tout est tenu. */
export function prochain<P extends { id: string; ratio: number | null }>(points: P[], apres: string): P | null {
  const debut = points.findIndex((p) => p.id === apres);
  for (let k = 1; k <= points.length; k++) {
    const p = points[(debut + k) % points.length];
    if (p.id !== apres && p.ratio != null && p.ratio < 1) return p;
  }
  return null;
}
