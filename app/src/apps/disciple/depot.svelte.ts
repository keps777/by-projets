// Lecture et écriture des fiches « disciple: » (spec §32), et le temps noté au point DISCIPLES.
import type { Jour } from '@core/types.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, supprimerFiche } from '../commun/donnees.ts';
import { nouvelId } from '@core/ids.ts';
import { suppression } from './logique.ts';
import { CODE, type Disciple, type Donnees, type Engagement, type Lecon, type Note, type Projet, type Rencontre } from './modele.ts';

const P = PREFIXES.disciple;
const CLES = { disciples: 'p', lecons: 'lecon', rencontres: 'rv', engagements: 'pas', notes: 'note', projets: 'projet' } as const;
type Sorte = keyof Donnees;

/** Toutes les fiches, rangées par sorte (une seule lecture). */
export function lireTout(): Donnees {
  const d: Donnees = { disciples: [], lecons: [], rencontres: [], engagements: [], notes: [], projets: [] };
  const sortes = new Map(Object.entries(CLES).map(([sorte, cle]) => [cle as string, sorte as Sorte]));
  for (const f of fiches<{ id: string }>(P)) {
    const sorte = sortes.get(f.etiquette.slice(P.length).split(':')[0]);
    if (sorte) (d[sorte] as { id: string }[]).push(f.valeur);
  }
  return d;
}

export const nouveau = (): string => nouvelId();
const garder = <T extends { id: string }>(sorte: Sorte, v: T): void => ecrireFiche(`${P}${CLES[sorte]}:${v.id}`, v);
const oter = (sorte: Sorte, id: string): void => supprimerFiche(`${P}${CLES[sorte]}:${id}`);

export const garderDisciple = (v: Disciple) => garder('disciples', v);
export const garderLecon = (v: Lecon) => garder('lecons', v);
export const garderRencontre = (v: Rencontre) => garder('rencontres', v);
export const garderEngagement = (v: Engagement) => garder('engagements', v);
export const garderNote = (v: Note) => garder('notes', v);
export const garderProjet = (v: Projet) => garder('projets', v);
export const oterLecon = (id: string) => oter('lecons', id);
export const oterRencontre = (id: string) => oter('rencontres', id);
export const oterEngagement = (id: string) => oter('engagements', id);
export const oterNote = (id: string) => oter('notes', id);
export const oterProjet = (id: string) => oter('projets', id);

export function oterDisciple(d: Donnees, id: string): void {
  const s = suppression(d, id);
  for (const x of s.rattaches) garderDisciple(x);
  for (const e of s.etiquettes) supprimerFiche(P + e);
}

/** La rencontre a eu lieu : elle est marquée faite et son temps va au point DISCIPLES (une fois). */
export function terminerRencontre(r: Rencontre, secondes: number, jour: Jour): boolean {
  if (r.faite) return true;
  const saisie = enregistrerTemps(CODE, jour, secondes, [{ cle: 'fois', type: 'fois', num: 1 }]);
  garderRencontre({ ...r, jour, faite: true, secondes: Math.max(0, Math.round(secondes)) });
  return !!saisie;
}
