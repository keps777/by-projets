// Servir : lecture et écriture des fiches « servir: » (spec §34), et le temps compté au point EVANG.
import { lundiDe, ajouterJours } from '@core/dates.ts';
import { nouvelId } from '@core/ids.ts';
import type { Jour } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { auMoins, chiffresVides, choixDuSoir, estLaDerniere, etapeSuivante } from './logique.ts';
import type { Chiffres, Conversation, Episode, Personne, Soir } from './modele.ts';

const P = PREFIXES.servir;
type Sorte = 'p' | 'e' | 'c';
const cle = (sorte: Sorte, id: string) => `${P}${sorte}:${id}`;
const liste = <T extends { id: string }>(sorte: Sorte): T[] => fiches<T>(`${P}${sorte}:`).map((f) => f.valeur).filter((v) => v && !!v.id);

export const personnes = (): Personne[] => liste<Personne>('p');
export const personne = (id: string): Personne | null => lireFiche<Personne>(cle('p', id));
export const episodes = (): Episode[] => liste<Episode>('e');
export const conversations = (): Conversation[] => liste<Conversation>('c');
export const conversation = (id: string): Conversation | null => lireFiche<Conversation>(cle('c', id));

export type SaisiePersonne = Pick<Personne, 'prenom' | 'stade' | 'pas' | 'quand' | 'attend' | 'question'> & { id?: string };
/** Crée ou corrige une personne ; rend son identifiant, ou null sans prénom. */
export function garderPersonne(s: SaisiePersonne): string | null {
  const prenom = s.prenom.trim();
  if (!prenom) return null;
  const deja = s.id ? personne(s.id) : null;
  const id = deja?.id ?? nouvelId();
  ecrireFiche<Personne>(cle('p', id), {
    id, prenom, stade: s.stade, pas: s.pas.trim(), quand: s.quand, attend: s.attend, question: s.attend ? s.question.trim() : '',
    prie: deja?.prie ?? null, cree: deja?.cree ?? Date.now()
  });
  return id;
}
export function repondu(id: string): void {
  const p = personne(id);
  if (p) ecrireFiche<Personne>(cle('p', id), { ...p, attend: null, question: '' });
}
/** Retire la personne et ses conversations : son prénom n'est gardé nulle part. */
export function oterPersonne(id: string): void {
  for (const c of conversations()) if (c.personne === id) supprimerFiche(cle('c', c.id));
  supprimerFiche(cle('p', id));
}

export type SaisieEpisode = Omit<Episode, 'id' | 'cree'> & { id?: string };
export function garderEpisode(s: SaisieEpisode): string | null {
  const titre = s.titre.trim();
  if (!titre) return null;
  const deja = s.id ? lireFiche<Episode>(cle('e', s.id)) : null;
  const id = deja?.id ?? nouvelId();
  ecrireFiche<Episode>(cle('e', id), { ...s, id, titre, pour: s.pour.trim(), lien: s.lien.trim(), note: s.note.trim(), cree: deja?.cree ?? Date.now() });
  return id;
}
export function avancerEpisode(id: string): void {
  const e = lireFiche<Episode>(cle('e', id));
  if (e) ecrireFiche<Episode>(cle('e', id), { ...e, etape: etapeSuivante(e.etape) });
}
export const oterEpisode = (id: string): void => supprimerFiche(cle('e', id));

const semaine = (lundi: Jour) => `${P}s:${lundi}`;
export const chiffresDe = (jour: Jour): Chiffres | null => lireFiche<Chiffres>(semaine(lundiDe(jour)));
export const chiffresPasses = (jour: Jour): Chiffres | null => chiffresDe(ajouterJours(lundiDe(jour), -7));
export function corrigerChiffres(jour: Jour, c: Chiffres): void {
  const vides = chiffresVides();
  if ((Object.keys(vides) as (keyof Chiffres)[]).every((k) => c[k] === null)) supprimerFiche(semaine(lundiDe(jour)));
  else ecrireFiche<Chiffres>(semaine(lundiDe(jour)), c);
}

export const soir = (): Soir | null => lireFiche<Soir>(`${P}soir`);
export const choisirSoir = (jour: Jour, ids: string[]): void => ecrireFiche<Soir>(`${P}soir`, { jour, ids });
/** Note (ou retire) la prière du soir ; les prénoms affichés ne bougent plus de la soirée. */
export function prier(id: string, auj: Jour): void {
  const tous = personnes(), p = tous.find((x) => x.id === id);
  if (!p) return;
  choisirSoir(auj, choixDuSoir(tous, soir(), auj).map((x) => x.id));
  ecrireFiche<Personne>(cle('p', id), { ...p, prie: p.prie === auj ? null : auj });
}

export type SaisieConversation = Omit<Conversation, 'id' | 'saisie' | 'cree'> & { id?: string; question: string };
/** Garde la conversation, remplace le temps compté et met la personne à jour (spec §34). */
export function garderConversation({ question, ...s }: SaisieConversation): string | null {
  const p = personne(s.personne);
  if (!p) return null;
  const deja = s.id ? conversation(s.id) : null;
  if (deja?.saisie) magasin.supprimer('saisies', [deja.saisie]);
  const id = deja?.id ?? nouvelId();
  const minutes = Math.max(0, Math.round(s.minutes) || 0);
  const saisie = minutes ? enregistrerTemps('EVANG', s.jour, minutes * 60, [{ cle: 'nombre:personnes', type: 'nombre', num: 1 }]) : null;
  const c: Conversation = { ...s, id, minutes, saisie, entendu: s.entendu.trim(), dit: s.dit.trim(), pas: s.pas.trim(), cree: deja?.cree ?? Date.now() };
  ecrireFiche<Conversation>(cle('c', id), c);
  const maj: Personne = { ...p };
  if (estLaDerniere(c, conversations())) { maj.pas = c.pas; maj.quand = c.quand; }
  if (c.vus) maj.stade = 'rencontre';
  else if (!deja && c.suite !== 'attendre') maj.stade = auMoins(maj.stade, 'discute');
  if (!deja) {
    maj.question = c.suite === 'question' ? question.trim() : '';
    maj.attend = maj.question ? c.jour : null;
  }
  ecrireFiche<Personne>(cle('p', p.id), maj);
  return id;
}
export function oterConversation(id: string): void {
  const c = conversation(id);
  if (c?.saisie) magasin.supprimer('saisies', [c.saisie]);
  supprimerFiche(cle('c', id));
}
