// Rencontres (spec §35) : les dates d'une période, les semaines de l'année et les semaines vécues ensemble.
import { ajouterJours, ecartJours, lundiDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Note, Rencontre } from './modele.ts';

export interface Date_ { rencontre: Rencontre; jour: Jour }

/** Dates d'une rencontre dans [debut, fin], sans les dates retirées. */
export function datesDe(r: Rencontre, debut: Jour, fin: Jour): Jour[] {
  if (!r.hebdo) return r.jour >= debut && r.jour <= fin && !r.sauf.includes(r.jour) ? [r.jour] : [];
  const out: Jour[] = [];
  const saut = Math.max(0, Math.ceil(ecartJours(r.jour, debut) / 7));
  for (let j = ajouterJours(r.jour, saut * 7); j <= fin; j = ajouterJours(j, 7)) if (!r.sauf.includes(j)) out.push(j);
  return out;
}

export function occurrences(rencontres: Rencontre[], debut: Jour, fin: Jour): Date_[] {
  return rencontres.flatMap((r) => datesDe(r, debut, fin).map((jour) => ({ rencontre: r, jour })))
    .sort((a, b) => a.jour.localeCompare(b.jour) || (a.rencontre.heure || '99').localeCompare(b.rencontre.heure || '99'));
}

export const prochaineDate = (r: Rencontre, apres: Jour): Jour | null => datesDe(r, apres, ajouterJours(r.jour > apres ? r.jour : apres, 371))[0] ?? null;

export const noteDe = (notes: Note[], rencontre: string, jour: Jour): Note | null => notes.find((n) => n.rencontre === rencontre && n.jour === jour) ?? null;

/** La dernière date passée (7 jours, aujourd'hui compris) pas encore notée. */
export function aNoter(rencontres: Rencontre[], notes: Note[], auj: Jour): Date_ | null {
  const passees = occurrences(rencontres, ajouterJours(auj, -6), auj).filter((o) => o.rencontre.reponses[o.jour] !== 'non' && !noteDe(notes, o.rencontre.id, o.jour));
  return passees.at(-1) ?? null;
}

/** L'année ISO d'un jour : celle du jeudi de sa semaine. */
export const anneeDe = (j: Jour): number => Number(ajouterJours(lundiDe(j), 3).slice(0, 4));

/** Les lundis des semaines ISO de l'année (52 ou 53). */
export function semainesDe(annee: number): Jour[] {
  const fin = lundiDe(`${annee + 1}-01-04`);
  const out: Jour[] = [];
  for (let j = lundiDe(`${annee}-01-04`); j < fin; j = ajouterJours(j, 7)) out.push(j);
  return out;
}

export interface Pave { lundi: Jour; vecue: boolean; ici: boolean; passee: boolean }
export function carteAnnee(annee: number, notes: Note[], auj: Jour): { paves: Pave[]; vecues: number; ecoulees: number } {
  const vecues = new Set(notes.map((n) => lundiDe(n.jour)));
  const ici = lundiDe(auj);
  const paves = semainesDe(annee).map((lundi) => ({ lundi, vecue: vecues.has(lundi), ici: lundi === ici, passee: lundi < ici }));
  return { paves, vecues: paves.filter((p) => p.vecue).length, ecoulees: paves.filter((p) => p.passee || p.ici).length };
}
