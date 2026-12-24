// Lecture et écriture des fiches « perseverer: » (spec §35).
import { nouvelId } from '@core/ids.ts';
import { PREFIXES, ecrireFiche, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { oublier } from './menage.ts';
import type { Donnees, Frere, Geste, Note, Rencontre } from './modele.ts';

const P = PREFIXES.perseverer;
const CLES = { freres: 'f', rencontres: 'r', notes: 'n', gestes: 'g' } as const;
type Sorte = keyof Donnees;

/** Toutes les fiches, rangées par sorte (une seule lecture). */
export function lireTout(): Donnees {
  const d: Donnees = { freres: [], rencontres: [], notes: [], gestes: [] };
  const sortes = new Map(Object.entries(CLES).map(([sorte, cle]) => [cle as string, sorte as Sorte]));
  for (const f of fiches<{ id: string }>(P)) {
    const sorte = sortes.get(f.etiquette.slice(P.length).split(':')[0]);
    if (sorte && f.valeur?.id) (d[sorte] as { id: string }[]).push(f.valeur);
  }
  return d;
}

export const nouveau = (): string => nouvelId();
const cle = (sorte: Sorte, id: string) => `${P}${CLES[sorte]}:${id}`;
const garder = <T extends { id: string }>(sorte: Sorte, v: T): void => ecrireFiche(cle(sorte, v.id), v);
export const oter = (sorte: Sorte, id: string): void => supprimerFiche(cle(sorte, id));

export const garderFrere = (v: Frere) => garder('freres', v);
export const garderRencontre = (v: Rencontre) => garder('rencontres', v);
export const garderNote = (v: Note) => garder('notes', v);
export const garderGeste = (v: Geste) => garder('gestes', v);

/** Relit la fiche avant d'écrire : deux appuis de suite ne s'écrasent pas. */
export function changerFrere(id: string, f: (x: Frere) => Frere): void {
  const x = lireFiche<Frere>(cle('freres', id));
  if (x) garderFrere(f(x));
}

/** Retire quelqu'un partout : ses gestes et sa présence au Cahier. */
export function oterFrere(id: string): void {
  const { notes, gestes } = oublier(lireTout(), id);
  for (const n of notes) garderNote(n);
  for (const g of gestes) oter('gestes', g);
  oter('freres', id);
}
