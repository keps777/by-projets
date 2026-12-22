// Lecture et écriture des fiches `donner:` (spec §20 et §27).
import { PREFIXES, ecrireFiche, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { nouvelId } from '@core/ids.ts';
import type { Entree, Geste, Personne, Projet } from './modele.ts';

const P = PREFIXES.donner;
const liste = <T>(sorte: string): T[] => fiches<T>(`${P}${sorte}:`).map((f) => f.valeur);
const une = <T>(sorte: string, id: string): T | null => lireFiche<T>(`${P}${sorte}:${id}`);
const ecrire = <T extends { id: string }>(sorte: string, v: T): T => { ecrireFiche(`${P}${sorte}:${v.id}`, v); return v; };

export const nouveau = (): string => nouvelId();

export const personnes = (): Personne[] => liste<Personne>('p').sort((a, b) => a.prenom.localeCompare(b.prenom, 'fr'));
export const personne = (id: string | null) => (id ? une<Personne>('p', id) : null);
export const ecrirePersonne = (p: Personne) => ecrire('p', { id: p.id, prenom: p.prenom.trim(), lien: p.lien.trim() });

export const gestes = (): Geste[] => liste<Geste>('g');
export const geste = (id: string) => une<Geste>('g', id);
export const ecrireGeste = (g: Geste) => ecrire('g', g);
export const supprimerGeste = (id: string) => supprimerFiche(`${P}g:${id}`);

export const entrees = (): Entree[] => liste<Entree>('n').sort((a, b) => b.jour.localeCompare(a.jour));
export const entree = (id: string) => une<Entree>('n', id);
export const ecrireEntree = (e: Entree) => ecrire('n', { ...e, texte: e.texte.trim() });
export const supprimerEntree = (id: string) => supprimerFiche(`${P}n:${id}`);

export const projets = (): Projet[] => liste<Projet>('j');
export const projet = (id: string) => une<Projet>('j', id);
export const ecrireProjet = (p: Projet) => ecrire('j', p);
export const supprimerProjet = (id: string) => supprimerFiche(`${P}j:${id}`);

/** Ses notes et ses gestes prévus partent avec elle ; les gestes faits restent au jardin, sans nom. */
export function supprimerPersonne(id: string): void {
  for (const e of entrees()) if (e.pour === id) supprimerEntree(e.id);
  for (const g of gestes()) {
    if (g.pour !== id) continue;
    if (g.fait) ecrireGeste({ ...g, pour: null, note: null, precision: '' });
    else supprimerGeste(g.id);
  }
  supprimerFiche(`${P}p:${id}`);
}
