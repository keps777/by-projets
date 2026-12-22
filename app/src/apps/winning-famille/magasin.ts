// Ce que « Winning Famille » lit et écrit (spec §31) : des fiches `famille:`, et le temps au point EVANG ou PA sur demande.
import type { Jour } from '@core/types.ts';
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { ecrireFiche, enregistrerTemps, fiches, lireFiche, pointParCode, supprimerFiche } from '../commun/donnees.ts';
import { PAS_PROPOSES, type Chemin, type Date_, type Entree, type Exauce, type Geste, type Genre, type Pas, type Proche } from './modele.ts';
import { pasCourant, porter } from './logique.ts';

const PROCHE = 'famille:proche:', GESTE = 'famille:geste:', CHEMIN = 'famille:chemin:', NOTE = 'famille:note:', EXAUCE = 'famille:exauce:', DATE = 'famille:date:';
const valeurs = <T>(p: string): T[] => fiches<T>(p).map((f) => f.valeur);

export const proches = (): Proche[] => valeurs<Proche>(PROCHE);
export const proche = (id: string): Proche | null => lireFiche<Proche>(PROCHE + id);
export const ecrireProche = (p: Proche): void => ecrireFiche(PROCHE + p.id, p);
export function ajouterProche(nom: string, lien = ''): string {
  const id = nouvelId();
  ecrireProche({ id, nom: nom.trim(), lien: lien.trim(), question: '', intentions: [], prie: [], cree: aujourdhui() });
  return id;
}
/** Retire un proche et ce qui ne parle que de lui ; ses dates restent, sans lien. */
export function retirerProche(id: string): void {
  for (const g of gestes()) if (g.proche === id) supprimerFiche(GESTE + g.id);
  for (const n of entrees()) if (n.proche === id) supprimerFiche(NOTE + n.id);
  for (const e of exauces()) if (e.proche === id) supprimerFiche(EXAUCE + e.id);
  for (const d of dates()) if (d.proche === id) ecrireDate({ ...d, proche: '' });
  supprimerFiche(CHEMIN + id);
  supprimerFiche(PROCHE + id);
}
export function prier(id: string): void {
  const p = proche(id);
  if (p) ecrireProche(porter(p, aujourdhui()));
}

export const gestes = (): Geste[] => valeurs<Geste>(GESTE);
export function noterGeste(procheId: string, genre: Genre, jour: Jour = aujourdhui()): string {
  const id = nouvelId();
  ecrireFiche<Geste>(GESTE + id, { id, proche: procheId, genre, jour });
  return id;
}
export const retirerGeste = (id: string): void => supprimerFiche(GESTE + id);

export const chemins = (): Chemin[] => valeurs<Chemin>(CHEMIN);
export const chemin = (procheId: string): Chemin | null => lireFiche<Chemin>(CHEMIN + procheId);
export const ecrireChemin = (c: Chemin): void => ecrireFiche(CHEMIN + c.proche, c);
export const retirerChemin = (procheId: string): void => supprimerFiche(CHEMIN + procheId);
export const ouvrirChemin = (procheId: string): void => ecrireChemin({ proche: procheId, cree: aujourdhui(), pas: PAS_PROPOSES.map((x) => ({ ...x, id: nouvelId() })) });

export function cocherPas(procheId: string, pasId: string): void {
  const c = chemin(procheId);
  if (c) ecrireChemin({ ...c, pas: c.pas.map((x) => (x.id === pasId ? { ...x, fait: aujourdhui() } : x)) });
}
/** « C'est fait » : le pas est coché, le geste compté, le prochain geste prévu (s'il venait de ce pas) effacé. */
export function fairePas(procheId: string, pas: Pas): void {
  const c = chemin(procheId), p = proche(procheId);
  if (!c) return;
  const courant = pasCourant(c);
  cocherPas(procheId, pas.id);
  noterGeste(procheId, pas.genre);
  if (p?.prochain && courant?.id === pas.id && p.prochain.texte === pas.titre) ecrireProche({ ...p, prochain: undefined });
}

export const entrees = (): Entree[] => valeurs<Entree>(NOTE).sort((a, b) => b.jour.localeCompare(a.jour));
export const ecrireEntree = (e: Entree): void => ecrireFiche(NOTE + e.id, e);
export const retirerEntree = (id: string): void => supprimerFiche(NOTE + id);

export const exauces = (): Exauce[] => valeurs<Exauce>(EXAUCE).sort((a, b) => b.jour.localeCompare(a.jour));
export const ecrireExauce = (e: Exauce): void => ecrireFiche(EXAUCE + e.id, e);
export const retirerExauce = (id: string): void => supprimerFiche(EXAUCE + id);

export const dates = (): Date_[] => valeurs<Date_>(DATE);
export const ecrireDate = (d: Date_): void => ecrireFiche(DATE + d.id, d);
export const retirerDate = (id: string): void => supprimerFiche(DATE + id);

export const aPoint = (code: 'PA' | 'EVANG'): boolean => !!pointParCode(code)?.projet_id;
export const compterPriere = (secondes: number): boolean => !!enregistrerTemps('PA', aujourdhui(), secondes);
export const compterPartage = (secondes: number): boolean => !!enregistrerTemps('EVANG', aujourdhui(), secondes, [{ cle: 'nombre:personnes', type: 'nombre', num: 1 }]);
