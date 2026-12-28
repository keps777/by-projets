// Le cahier, les exaucements et l'année, en fonctions pures (spec §40).
import { ajouterJours, ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Page, Seance, Sujet } from './modele.ts';

const rang = (a: Page, b: Page) => a.jour.localeCompare(b.jour) || a.heure - b.heure || a.id.localeCompare(b.id);

/** Les pages numérotées dans l'ordre d'écriture, rendues de la plus récente à la plus ancienne. */
export const numeroter = (pages: readonly Page[]): (Page & { n: number })[] => [...pages].sort(rang).map((p, i) => ({ ...p, n: i + 1 })).reverse();

export const FILTRES = [{ id: 'tout', nom: 'Tout' }, { id: 'recu', nom: 'Reçu' }, { id: 'reponses', nom: 'Réponses' }, { id: 'pensees', nom: 'Pensées' }] as const;
export type Filtre = (typeof FILTRES)[number]['id'];
export const filtrer = <T extends Page>(pages: readonly T[], f: Filtre): T[] =>
  pages.filter((p) => f === 'tout' || (f === 'recu' ? p.genre === 'parole' || p.genre === 'image' : p.genre === (f === 'reponses' ? 'reponse' : 'pensee')));

export interface Exaucement { jours: number; fois: number; a: number }
/** Jours entre la demande et la réponse, jours où il a été prié, et « à combien » (moi compris). */
export function exaucement(s: Sujet, seances: readonly Seance[]): Exaucement {
  const fin = s.exauce ?? s.cree;
  const gens = new Set(seances.filter((x) => x.sujets.includes(s.id)).flatMap((x) => x.avec));
  return { jours: Math.max(1, ecartJours(s.cree, fin)), fois: s.prie.filter((j) => j <= fin).length, a: gens.size + 1 };
}

export const exauces = (s: readonly Sujet[]) => s.filter((x) => x.exauce).sort((a, b) => b.exauce!.localeCompare(a.exauce!));

/** La semaine (0 à 51) d'un jour dans son année. */
export const semaineDe = (j: Jour) => Math.min(51, Math.floor(ecartJours(`${j.slice(0, 4)}-01-01`, j) / 7));

export interface Semaine { jours: number; secondes: number }
/** 52 semaines : jours priés ensemble et temps. */
export function annee(seances: readonly Seance[], an: string): Semaine[] {
  const jours = Array.from({ length: 52 }, () => new Set<Jour>()), temps = new Array<number>(52).fill(0);
  for (const s of seances) if (s.jour.startsWith(an)) { const k = semaineDe(s.jour); jours[k].add(s.jour); temps[k] += s.secondes; }
  return jours.map((j, i) => ({ jours: j.size, secondes: temps[i] }));
}

/** Jours de suite, jusqu'à aujourd'hui (ou hier, la journée n'étant pas finie). */
export function serie(jours: ReadonlySet<Jour>, auj: Jour): number {
  let j = jours.has(auj) ? auj : ajouterJours(auj, -1), n = 0;
  while (jours.has(j)) { n++; j = ajouterJours(j, -1); }
  return n;
}
