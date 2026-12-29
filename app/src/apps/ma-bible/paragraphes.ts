// Les paragraphes d'une traduction (spec §38) : un fichier par traduction, chargé une fois ; absent, on lit verset par verset.
import type { DebutsLivre } from './noyau/paragraphes.ts';

const memoire = new Map<string, Promise<DebutsLivre[] | null>>();

export function chargerParagraphes(version: 'lsg' | 'darby'): Promise<DebutsLivre[] | null> {
  let p = memoire.get(version);
  if (!p) {
    p = fetch(`/bible/${version}/paragraphes.json`)
      .then((r) => (r.ok ? (r.json() as Promise<DebutsLivre[]>) : null))
      .then((d) => (Array.isArray(d) && d.length === 66 ? d : null))
      .catch(() => null);
    memoire.set(version, p);
    void p.then((d) => { if (!d) memoire.delete(version); });
  }
  return p;
}
