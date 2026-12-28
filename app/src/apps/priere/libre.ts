// Le chrono libre et ses onglets, en fonctions pures (spec §22) : quel onglet est actif, combien chacun a reçu.
// Le temps total vient du chrono du point PA ; les onglets n'en sont que le détail.
import { MOMENTS, type Moment } from './modele.ts';

export interface Onglets {
  /** Un moment, ou « b:<id> » pour un bulletin ; null tant qu'aucun onglet n'a été touché. */
  actif: string | null;
  /** Depuis quand l'onglet actif tourne ; null en pause. */
  depuis: number | null;
  /** Millisecondes passées dans chaque onglet, hors le morceau en cours. */
  passe: Record<string, number>;
}

/** En dessous, un onglet n'a été qu'effleuré : le moment ne compte pas. */
export const SEUIL = 30;

export const cleBulletin = (id: string): string => `b:${id}`;
export const bulletinDe = (cle: string | null): string | null => (cle?.startsWith('b:') ? cle.slice(2) : null);
export const estMoment = (cle: string): cle is Moment => (MOMENTS as readonly string[]).includes(cle);

/** Millisecondes passées dans un onglet. */
export function ecoule(o: Onglets, cle: string, maintenant: number): number {
  return (o.passe[cle] ?? 0) + (cle === o.actif && o.depuis !== null ? Math.max(0, maintenant - o.depuis) : 0);
}

/** Met de côté le temps de l'onglet actif et arrête de compter. */
export function figer<T extends Onglets>(o: T, maintenant: number): T {
  if (o.depuis === null) return o;
  const passe = o.actif ? { ...o.passe, [o.actif]: ecoule(o, o.actif, maintenant) } : o.passe;
  return { ...o, passe, depuis: null };
}

export const relancer = <T extends Onglets>(o: T, maintenant: number): T => (o.depuis === null ? { ...o, depuis: maintenant } : o);

/** Toucher un onglet : il devient actif et son temps reprend là où il était. */
export function choisir<T extends Onglets>(o: T, cle: string, maintenant: number): T {
  if (o.actif === cle && o.depuis !== null) return o;
  return { ...figer(o, maintenant), actif: cle, depuis: maintenant };
}

/** Les secondes par onglet : les moments dans leur ordre, puis les bulletins. */
export function detail(o: Onglets, maintenant: number): { cle: string; secondes: number }[] {
  const cles = [...new Set([...Object.keys(o.passe), ...(o.actif ? [o.actif] : [])])];
  const rang = (c: string) => (estMoment(c) ? MOMENTS.indexOf(c) : MOMENTS.length);
  return cles
    .sort((a, b) => rang(a) - rang(b))
    .map((cle) => ({ cle, secondes: Math.round(ecoule(o, cle, maintenant) / 1000) }))
    .filter((x) => x.secondes > 0);
}

/** Les moments vraiment priés, pour la fiche du temps et les projets en jours. */
export function momentsPries(o: Onglets, maintenant: number): Partial<Record<Moment, number>> {
  const out: Partial<Record<Moment, number>> = {};
  for (const { cle, secondes } of detail(o, maintenant)) if (estMoment(cle) && secondes >= SEUIL) out[cle] = secondes;
  return out;
}
