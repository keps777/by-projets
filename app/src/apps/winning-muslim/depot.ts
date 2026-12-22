// Les fiches de Winning Muslim (préfixe `muslim:`) : amis, notes, projets, progression (spec §30).
import { nouvelId } from '@core/ids.ts';
import type { Jour } from '@core/types.ts';
import { PREFIXES, ecrireFiche, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import type { Ami, AmiFiche, Appris, Note, NoteFiche, Projet, ProjetFiche, QuestionId } from './modele.ts';
import { basculerJour } from './logique.ts';

const P = PREFIXES.muslim;
const AMI = `${P}ami:`;
const NOTE = `${P}note:`;
const PROJET = `${P}projet:`;
const APPRIS = `${P}appris`;

const liste = <T>(prefixe: string): (T & { id: string })[] => fiches<T>(prefixe).map((f) => ({ ...f.valeur, id: f.etiquette.slice(prefixe.length) }));

/** Dans l'ordre d'arrivée. */
export const amis = (): AmiFiche[] => liste<Ami>(AMI);
export const ami = (id: string): AmiFiche | undefined => amis().find((a) => a.id === id);
/** Les plus récentes d'abord. */
export const notes = (): NoteFiche[] => liste<Note>(NOTE).reverse().sort((a, b) => b.jour.localeCompare(a.jour));
export const projets = (): ProjetFiche[] => liste<Projet>(PROJET);
export const appris = (): Appris => lireFiche<Appris>(APPRIS) ?? {};

function ecrireAmi({ id, ...a }: AmiFiche): void { ecrireFiche<Ami>(AMI + id, a); }

export function ajouterAmi(v: Pick<Ami, 'prenom' | 'pas' | 'jour' | 'heure'>, jour: Jour): string {
  const id = nouvelId();
  ecrireAmi({ ...v, prenom: v.prenom.trim(), pas: v.pas.trim(), id, faits: [], prie: [], cree: jour });
  return id;
}

export function modifierAmi(id: string, v: Partial<Ami>): void {
  const a = ami(id);
  if (a) ecrireAmi({ ...a, ...v });
}

export function prier(id: string, jour: Jour): void {
  const a = ami(id);
  if (a) ecrireAmi({ ...a, prie: basculerJour(a.prie, jour) });
}

/** Le pas en cours rejoint le chemin parcouru, le suivant prend sa place. */
export function avancer(id: string, suivant: Pick<Ami, 'pas' | 'jour' | 'heure'>, jour: Jour, fait: boolean): void {
  const a = ami(id);
  if (!a) return;
  const faits = fait && a.pas ? [...a.faits, { pas: a.pas, jour: a.jour !== null && a.jour < jour ? a.jour : jour }] : a.faits;
  ecrireAmi({ ...a, ...suivant, pas: suivant.pas.trim(), faits });
}

export const supprimerAmi = (id: string): void => supprimerFiche(AMI + id);

export function ecrireNote(v: Note, id: string = nouvelId()): void { ecrireFiche<Note>(NOTE + id, { ...v, texte: v.texte.trim() }); }
export const supprimerNote = (id: string): void => supprimerFiche(NOTE + id);

export function ecrireProjet(v: Projet, id: string = nouvelId()): void { ecrireFiche<Projet>(PROJET + id, v); }
export const supprimerProjet = (id: string): void => supprimerFiche(PROJET + id);

/** Une bonne réponse aujourd'hui. */
export function noterAppris(q: QuestionId, jour: Jour): void {
  const a = appris();
  if (!a[q]?.includes(jour)) ecrireFiche<Appris>(APPRIS, { ...a, [q]: [...(a[q] ?? []), jour] });
}
