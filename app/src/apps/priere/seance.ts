// La séance guidée en fonctions pures (spec §22) : quel moment, combien de temps il lui reste, pause et passage.
import { MOMENTS, type Durees, type Moment } from './modele.ts';

export interface Cours {
  moments: Moment[];
  pas: number;
  /** Millisecondes passées dans chaque moment, hors le morceau en cours. */
  passe: Partial<Record<Moment, number>>;
  /** Depuis quand le moment en cours tourne ; null en pause. */
  depuis: number | null;
}

/** Les moments d'une prière : un seul si demandé, sinon tous ceux qui ont une durée (au moins le merci). */
export function creerCours(durees: Durees, seul: Moment | null, maintenant: number): Cours {
  const actifs = MOMENTS.filter((m) => durees[m] > 0);
  return { moments: seul ? [seul] : actifs.length ? actifs : ['merci'], pas: 0, passe: {}, depuis: maintenant };
}

export const momentDe = (c: Cours): Moment => c.moments[c.pas];

export function ecoule(c: Cours, m: Moment, maintenant: number): number {
  return (c.passe[m] ?? 0) + (m === momentDe(c) && c.depuis !== null ? Math.max(0, maintenant - c.depuis) : 0);
}

/** Secondes restantes du moment en cours. */
export const reste = (c: Cours, durees: Durees, maintenant: number): number =>
  Math.max(0, Math.ceil((durees[momentDe(c)] * 1000 - ecoule(c, momentDe(c), maintenant)) / 1000));

/** Met le temps de côté et arrête le décompte. */
export function figer(c: Cours, maintenant: number): Cours {
  return c.depuis === null ? c : { ...c, passe: { ...c.passe, [momentDe(c)]: ecoule(c, momentDe(c), maintenant) }, depuis: null };
}

export const relancer = (c: Cours, maintenant: number): Cours => (c.depuis === null ? { ...c, depuis: maintenant } : c);

/** Passe à un autre moment (la pause, s'il y en a une, continue). `plafond` : ne compter au moment quitté que sa durée prévue. */
export function aller(c: Cours, pas: number, maintenant: number, plafond?: number): Cours {
  const cible = Math.max(0, Math.min(c.moments.length - 1, pas));
  if (cible === c.pas) return c;
  const f = figer(c, maintenant);
  const m = momentDe(f);
  const passe = plafond === undefined ? f.passe : { ...f.passe, [m]: Math.min(f.passe[m] ?? 0, plafond * 1000) };
  return { ...f, passe, pas: cible, depuis: c.depuis === null ? null : maintenant };
}

/** Secondes passées par moment, pour la fiche du temps. */
export function secondesParMoment(c: Cours, maintenant: number): Partial<Record<Moment, number>> {
  const out: Partial<Record<Moment, number>> = {};
  for (const m of c.moments) { const s = Math.round(ecoule(c, m, maintenant) / 1000); if (s > 0) out[m] = s; }
  return out;
}
