// Le journal de lecture (spec §38) : une fiche datée par chapitre lu, ou par lot « déjà lu avant ».
import { nouvelId } from '@core/ids.ts';
import { aujourdhui, maintenantLocal } from '../../data/temps.svelte.ts';
import { PREFIXES, ecrireFiche, fiches, supprimerFiche } from '../commun/donnees.ts';
import { derniere, sans, valide, type Entree, type Lecture } from './noyau/compteur.ts';

const P = `${PREFIXES.mabible}l:`;

export const lectures = (): Entree[] => fiches<Lecture>(P).flatMap((f) => (f.valeur && Array.isArray(f.valeur.ch) ? [{ ...f.valeur, id: f.etiquette.slice(P.length) }] : []));

function ajouter(l: Lecture): string {
  const id = nouvelId();
  ecrireFiche(P + id, l);
  return id;
}
/** Un chapitre lu maintenant. */
export const noterLu = (l: number, c: number, vs: string): string =>
  ajouter({ j: aujourdhui(), h: Math.floor(maintenantLocal().minutes), vs, ch: [[l, c]] });
/** Des chapitres lus avant l'application : sans date. */
export function noterAvant(ch: [number, number][]): string | null {
  const ok = ch.filter(valide);
  return ok.length ? ajouter({ j: null, h: null, vs: '', ch: ok }) : null;
}

/** Pour « Annuler » : la lecture revient telle qu'elle était. */
export const remettre = (e: Entree): void => ecrireFiche(P + e.id, { j: e.j, h: e.h, vs: e.vs, ch: e.ch });
export const effacer = (id: string): void => supprimerFiche(P + id);

/** Retire une lecture (la plus récente) de chacun de ces chapitres. Rend le nombre retiré. */
export function retirer(ch: [number, number][]): number {
  const liste = lectures();
  const changees = new Set<string>();
  let n = 0;
  for (const [l, c] of ch) {
    const e = derniere(liste, l, c);
    if (!e) continue;
    const reste = sans(e, l, c);
    e.ch = reste?.ch ?? [];
    changees.add(e.id);
    n++;
  }
  for (const e of liste) {
    if (!changees.has(e.id)) continue;
    if (e.ch.length) ecrireFiche(P + e.id, { j: e.j, h: e.h, vs: e.vs, ch: e.ch }); else effacer(e.id);
  }
  return n;
}

export function retirerDe(id: string, l: number, c: number): void {
  const e = lectures().find((x) => x.id === id);
  if (!e) return;
  const reste = sans(e, l, c);
  if (reste) ecrireFiche(P + id, reste); else effacer(id);
}
