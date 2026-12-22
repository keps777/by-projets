// Ce que les écrans montrent (spec §23) : page par page, quatorze jours, année semaine par semaine, fils, défi en vedette.
import { ajouterJours, ecartJours, lundiDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Seance } from './logique.ts';
import type { Creneau, NoteLecture, ProjetLecture } from './memoire.ts';

export interface Case { de: number; a: number; etat: 'lue' | 'ici' | 'avenir'; notees: number }

/** Le livre page par page : une case par page, ou par groupe de pages quand il y en a plus de `max`. */
export function casesDuLivre(total: number, page: number, notees: number[], max = 66): Case[] {
  if (total < 1) return [];
  const taille = Math.ceil(total / max);
  return Array.from({ length: Math.ceil(total / taille) }, (_, i) => {
    const de = i * taille + 1, a = Math.min(total, de + taille - 1);
    return { de, a, etat: page >= a ? 'lue' : page + 1 >= de ? 'ici' : 'avenir', notees: notees.filter((p) => p >= de && p <= a).length };
  });
}

/** Pages lues sur ce livre pour chacun des `n` derniers jours (le plus ancien d'abord). */
export function pagesParJour(id: string, seances: Seance[], auj: Jour, n = 14): number[] {
  return Array.from({ length: n }, (_, i) => {
    const jour = ajouterJours(auj, i - n + 1);
    return seances.reduce((t, s) => t + (s.jour === jour ? (s.livres[id] ?? 0) : 0), 0);
  });
}

export interface Semaine { lundi: Jour; jours: number; etat: 'vide' | 'entamee' | 'pleine' | 'ici' }

/** Les `n` dernières semaines : pleine à partir de quatre jours lus ; la dernière est la semaine en cours. */
export function semainesLues(jours: ReadonlySet<Jour>, auj: Jour, n = 52): Semaine[] {
  const courante = lundiDe(auj);
  const par = new Map<Jour, number>();
  for (const j of jours) { const l = lundiDe(j); par.set(l, (par.get(l) ?? 0) + 1); }
  return Array.from({ length: n }, (_, i) => {
    const lundi = ajouterJours(courante, -7 * (n - 1 - i));
    const lus = par.get(lundi) ?? 0;
    return { lundi, jours: lus, etat: lundi === courante ? 'ici' : lus >= 4 ? 'pleine' : lus ? 'entamee' : 'vide' };
  });
}

/** « aujourd’hui », « hier », « il y a 7 jours ». */
export function ageDit(jour: Jour, auj: Jour): string {
  const n = ecartJours(jour, auj);
  return n <= 0 ? 'aujourd’hui' : n === 1 ? 'hier' : `il y a ${n} jours`;
}

export const ordinal = (n: number): string => (n === 1 ? '1er' : `${n}ᵉ`);

export interface Fil { nom: string; notes: number; livres: number }

/** Les fils, les plus fournis d'abord. */
export function filsDe(notes: Pick<NoteLecture, 'fil' | 'livre'>[]): Fil[] {
  const par = new Map<string, { notes: number; livres: Set<string> }>();
  for (const n of notes) {
    if (!n.fil) continue;
    const f = par.get(n.fil) ?? { notes: 0, livres: new Set<string>() };
    f.notes++;
    if (n.livre) f.livres.add(n.livre);
    par.set(n.fil, f);
  }
  return [...par].map(([nom, f]) => ({ nom, notes: f.notes, livres: f.livres.size })).sort((a, b) => b.notes - a.notes || a.nom.localeCompare(b.nom));
}

/** Le projet mis en vedette : parmi les inachevés, celui au rythme le plus serré, puis le plus long. */
export function defiEnVedette<T extends { p: ProjetLecture; c: Creneau[] }>(projets: T[]): T | null {
  return projets.filter((x) => x.c.some((k) => k.etat !== 'fait'))
    .sort((a, b) => a.p.semaines - b.p.semaines || b.p.livres.length - a.p.livres.length)[0] ?? null;
}

/** Semaine en cours d'un projet, sur sa durée totale (0 : pas encore commencé). */
export function semaineDuProjet(p: ProjetLecture, auj: Jour): { n: number; sur: number } {
  const sur = p.livres.length * Math.max(1, p.semaines);
  const n = auj < p.debut ? 0 : Math.min(sur, Math.floor(ecartJours(p.debut, auj) / 7) + 1);
  return { n, sur };
}
