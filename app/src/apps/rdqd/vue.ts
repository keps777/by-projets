// RDQD (spec §21) : ce que les écrans montrent (heures lisibles, étagères, années, projets finis, correction). Fonctions pures.
import type { Jour } from '@core/types.ts';
import type { Bloc, Rencontre } from './modele.ts';
import { avancee, type Avancee, type Projet } from './suite.ts';

const d2 = (n: number): string => String(n).padStart(2, '0');
/** « 21 h 47 ». */
export const hm = (minutes: number): string => `${Math.floor(minutes / 60)} h ${d2(minutes % 60)}`;
/** « 1 h 01 », « 42 min ». */
export function dureeLisible(secondes: number): string {
  const m = Math.round(secondes / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${d2(m % 60)}` : `${m} min`;
}
/** « 21 h 47 à 22 h 48 · 1 h 01 ». */
export const heuresLisibles = (r: Pick<Rencontre, 'debut' | 'fin' | 'secondes'>): string =>
  r.debut != null && r.fin != null ? `${hm(r.debut)} à ${hm(r.fin)} · ${dureeLisible(r.secondes)}` : r.secondes ? dureeLisible(r.secondes) : '';

const suite = (de: number, a: number): number[] => Array.from({ length: a - de }, (_, i) => de + i);
/** Les quatre étagères de « Ma Bible » (numéros de livres). */
export const ETAGERES: number[][] = [suite(0, 17), suite(17, 39), suite(39, 57), suite(57, 66)];

/** Les versets d'un chapitre où l'on a écrit (un passage « chapitre entier » les prend tous). */
export function versetsCouverts(rencontres: Rencontre[], l: number, c: number, nb: number): Set<number> {
  const vus = new Set<number>();
  for (const r of rencontres) for (const b of r.blocs) {
    if (b.l !== l || b.c !== c) continue;
    const [de, a] = b.de ? [b.de, Math.max(b.de, b.a)] : [1, nb];
    for (let v = de; v <= a && (!nb || v <= nb); v++) vus.add(v);
  }
  return vus;
}

export interface Annee { annee: string; /** « livre.chapitre » médités jusqu'à la fin de cette année. */ chapitres: Set<string> }

/** Le cumul année par année, des trois dernières années au plus (l'année en cours toujours là). */
export function annees(rencontres: Rencontre[], auj: Jour): Annee[] {
  const courante = Number(auj.slice(0, 4));
  const premiere = Math.min(courante, ...rencontres.filter((r) => r.blocs.length).map((r) => Number(r.jour.slice(0, 4))));
  return suite(Math.max(premiere, courante - 2), courante + 1).map((a) => ({
    annee: String(a),
    chapitres: new Set(rencontres.filter((r) => Number(r.jour.slice(0, 4)) <= a).flatMap((r) => r.blocs.map((b) => `${b.l}.${b.c}`)))
  }));
}

/** Chapitres d'un livre médités avant cette année, et ceux ajoutés cette année. */
export function remplissage(rencontres: Rencontre[], auj: Jour): Map<number, { avant: number; cette: number }> {
  const annee = auj.slice(0, 4);
  const avant = new Set(rencontres.filter((r) => r.jour.slice(0, 4) < annee).flatMap((r) => r.blocs.map((b) => `${b.l}.${b.c}`)));
  const tous = new Set(rencontres.flatMap((r) => r.blocs.map((b) => `${b.l}.${b.c}`)));
  const m = new Map<number, { avant: number; cette: number }>();
  for (const k of tous) {
    const l = Number(k.split('.')[0]);
    const x = m.get(l) ?? { avant: 0, cette: 0 };
    if (avant.has(k)) x.avant++; else x.cette++;
    m.set(l, x);
  }
  return m;
}

export interface Suivi { p: Projet; a: Avancee; /** Jour de la dernière rencontre, si le projet est terminé. */ finiLe: Jour | null; termine: boolean }

/** Chaque projet avec son avancement : en cours (actifs d'abord, puis en pause) et terminés. */
export function suivis(projets: Projet[], rencontres: Rencontre[], auj: Jour): { enCours: Suivi[]; termines: Suivi[] } {
  const tous = [...projets].sort((x, y) => Number(x.suspendu) - Number(y.suspendu) || x.cree.localeCompare(y.cree)).map((p): Suivi => {
    const a = avancee(p, rencontres, auj);
    const termine = p.genre === 'theme' ? a.faits >= a.total : !a.position;
    const miennes = rencontres.filter((r) => r.projet === p.id || (p.genre === 'livre' && r.jour >= p.cree && r.blocs.some((b) => b.l === p.livre)));
    return { p, a, termine, finiLe: termine ? miennes.map((r) => r.jour).sort().at(-1) ?? null : null };
  });
  return { enCours: tous.filter((s) => !s.termine), termines: tous.filter((s) => s.termine) };
}

/**
 * Fin d'une correction : les points vidés partent, et les passages que l'on vient de vider avec eux.
 * Un passage qui n'avait aucun point avant (texte collé : une référence et sa citation) reste.
 */
export function finirCorrection(blocs: Bloc[], sansPoint: ReadonlySet<string>): Bloc[] {
  return blocs.map((b) => ({ ...b, points: b.points.filter((p) => p.t.trim()) })).filter((b) => b.points.length || sansPoint.has(b.id));
}
