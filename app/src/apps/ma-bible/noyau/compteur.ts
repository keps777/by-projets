// Le compteur (spec §38) : tout se calcule depuis le journal des chapitres lus. Fonctions pures.
import type { Jour } from '@core/types.ts';
import { ajouterJours, lundiDe } from '@core/dates.ts';
import { LIVRES } from '@core/bible.ts';
import { nbVersets } from './numerotation.ts';

/** Une lecture notée : un chapitre lu ce jour, ou un lot « déjà lu avant » (`j` vide). Chapitres = [livre, chapitre Segond]. */
export interface Lecture { j: Jour | null; h: number | null; vs: string; ch: [number, number][] }
export interface Entree extends Lecture { id: string }

export const TOTAL_CHAPITRES = 1189, TOTAL_VERSETS = 31102, CHAPITRES_AT = 929, CHAPITRES_NT = 260, LIVRES_AT = 39;

export interface Tas { chapitres: number; versets: number }
export interface Bilan {
  /** « livre.chapitre » → nombre de lectures. */ fois: Map<string, number>;
  chapitres: number; versets: number; ancien: number; nouveau: number;
  /** Relectures comprises. */ lectures: number; versetsLectures: number;
  jour: Tas; semaine: Tas & { jours: number[] };
  livres: { lus: number; fois: number }[];
  /** Nombre de fois que la Bible entière a été lue, et chapitres déjà repris dans le tour suivant. */ bible: number; tour: number;
}

export const valide = ([l, c]: [number, number]): boolean => Number.isInteger(l) && Number.isInteger(c) && l >= 0 && l < 66 && c >= 1 && c <= LIVRES[l].chapitres;

export function compter(entrees: Lecture[], auj: Jour): Bilan {
  const lundi = lundiDe(auj);
  const semaineJours = Array.from({ length: 7 }, (_, i) => ajouterJours(lundi, i));
  const b: Bilan = {
    fois: new Map(), chapitres: 0, versets: 0, ancien: 0, nouveau: 0, lectures: 0, versetsLectures: 0,
    jour: { chapitres: 0, versets: 0 }, semaine: { chapitres: 0, versets: 0, jours: [0, 0, 0, 0, 0, 0, 0] },
    livres: [], bible: 0, tour: 0
  };
  for (const e of entrees) for (const x of e.ch) {
    if (!valide(x)) continue;
    const [l, c] = x, k = `${l}.${c}`, n = nbVersets(l, c), deja = b.fois.get(k) ?? 0;
    b.fois.set(k, deja + 1);
    if (!deja) { b.chapitres++; b.versets += n; if (l < LIVRES_AT) b.ancien++; else b.nouveau++; }
    b.lectures++; b.versetsLectures += n;
    if (e.j === auj) { b.jour.chapitres++; b.jour.versets += n; }
    const i = e.j ? semaineJours.indexOf(e.j) : -1;
    if (i >= 0) { b.semaine.chapitres++; b.semaine.versets += n; b.semaine.jours[i]++; }
  }
  b.livres = LIVRES.map((livre, l) => {
    let lus = 0, fois = Infinity;
    for (let c = 1; c <= livre.chapitres; c++) { const n = b.fois.get(`${l}.${c}`) ?? 0; if (n) lus++; fois = Math.min(fois, n); }
    return { lus, fois };
  });
  b.bible = Math.min(...b.livres.map((x) => x.fois));
  b.tour = [...b.fois.values()].filter((n) => n > b.bible).length;
  return b;
}

/** La lecture la plus récente d'un chapitre (les « déjà lu avant » en dernier). */
export function derniere(entrees: Entree[], l: number, c: number): Entree | undefined {
  return recentes(entrees).find((e) => e.ch.some(([x, y]) => x === l && y === c));
}
export const recentes = <T extends Lecture>(entrees: T[]): T[] =>
  [...entrees].sort((a, b) => (b.j ?? '').localeCompare(a.j ?? '') || (b.h ?? 0) - (a.h ?? 0));

/** L'entrée sans une lecture de ce chapitre ; null s'il ne reste rien. */
export function sans(e: Lecture, l: number, c: number): Lecture | null {
  const i = e.ch.findIndex(([x, y]) => x === l && y === c);
  if (i < 0) return e;
  const ch = e.ch.filter((_, k) => k !== i);
  return ch.length ? { j: e.j, h: e.h, vs: e.vs, ch } : null;
}

export const chapitresDuLivre = (l: number): [number, number][] => Array.from({ length: LIVRES[l].chapitres }, (_, i) => [l, i + 1]);
export const chapitresDe = (de: number, a: number): [number, number][] => Array.from({ length: a - de }, (_, i) => chapitresDuLivre(de + i)).flat();

/** « Genèse 1-3, 5 ; Exode » : le résumé d'un lot noté d'un coup. */
export function resumeChapitres(ch: [number, number][]): string {
  const par = new Map<number, number[]>();
  for (const [l, c] of ch.filter(valide)) par.set(l, [...(par.get(l) ?? []), c]);
  return [...par].sort((a, b) => a[0] - b[0]).map(([l, cs]) => {
    const s = [...new Set(cs)].sort((a, b) => a - b);
    if (s.length === LIVRES[l].chapitres) return LIVRES[l].nom;
    const plages: string[] = [];
    for (let i = 0; i < s.length; i++) { let j = i; while (s[j + 1] === s[j] + 1) j++; plages.push(j > i ? `${s[i]}-${s[j]}` : `${s[i]}`); i = j; }
    return `${LIVRES[l].nom} ${plages.join(', ')}`;
  }).join(' ; ');
}
