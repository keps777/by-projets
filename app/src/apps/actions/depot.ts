// Données des Actions : des fiches « actions: » et, à la demande, les points EVANG et ÂMES du rapport (spec §33).
import { utcVersLocal } from '@core/dates.ts';
import { nouvelId } from '@core/ids.ts';
import { fuseau } from '../../data/temps.svelte.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { PREFIXES, ecrireFiche, enregistrerTemps, fiches, lireFiche, pointParCode, supprimerFiche } from '../commun/donnees.ts';
import { MOI, corriger, directVide, nouvelleAction, type Action, type Campagne, type Membre, type Rapport, type Saisie, type Temoignage } from './modele.ts';

const P = PREFIXES.actions;
const cle = (type: 'a' | 'm' | 'c' | 't', id: string) => `${P}${type}:${id}`;
const liste = <T extends { id: string }>(type: 'a' | 'm' | 'c' | 't'): T[] => fiches<T>(`${P}${type}:`).map((f) => f.valeur).filter((v) => v && !!v.id);
const ecrire = <T extends { id: string }>(type: 'a' | 'm' | 'c' | 't', v: T) => ecrireFiche(cle(type, v.id), v);

export const actions = (): Action[] => liste<Action>('a');
export const action = (id: string): Action | null => lireFiche<Action>(cle('a', id));
export const membres = (): Membre[] => liste<Membre>('m');
export const campagnes = (): Campagne[] => liste<Campagne>('c');
export const temoignages = (): Temoignage[] => liste<Temoignage>('t');

export function creerAction(s: Saisie): string {
  const a = nouvelleAction(s, nouvelId);
  ecrire('a', a);
  return a.id;
}
export function corrigerAction(id: string, s: Saisie): void {
  const a = action(id);
  if (a) ecrire('a', corriger(a, s, nouvelId));
}
/** Relit la fiche avant d'écrire : deux appuis de suite ne s'écrasent pas. */
export function changer(id: string, f: (a: Action) => Action): void {
  const a = action(id);
  if (a) ecrire('a', f(a));
}
const effacerSaisies = (ids: string[]) => { if (ids.length) magasin.supprimer('saisies', ids); };
export function supprimerAction(id: string): void {
  effacerSaisies(action(id)?.rapport?.saisies ?? []);
  supprimerFiche(cle('a', id));
}

/** La date d'une sortie menée en direct est celle où elle a vraiment eu lieu. */
const jourDeSortie = (a: Action): string => (a.direct.debut === null ? a.jour : utcVersLocal(a.direct.debut, fuseau()).jour);
export const terminerSortie = (id: string, maintenant = Date.now()): void =>
  changer(id, (a) => ({ ...a, jour: jourDeSortie(a), direct: { ...a.direct, fin: maintenant } }));

export const pointsRelies = (): boolean => !!pointParCode('EVANG')?.projet_id;

/** Garde le rapport et remplace ce qui avait été mis au rapport de Luther Life. */
export function enregistrerRapport(id: string, nombres: { conversations: number; decisions: number; contacts: number }, r: Omit<Rapport, 'saisies'>, maintenant = Date.now()): void {
  const a = action(id);
  if (!a) return;
  effacerSaisies(a.rapport?.saisies ?? []);
  const jour = jourDeSortie(a);
  const saisies = r.compter ? [
    enregistrerTemps('EVANG', jour, r.minutes * 60, [{ cle: 'nombre:personnes', type: 'nombre', num: r.personnes }]),
    r.ames > 0 ? enregistrerTemps('ÂMES', jour, 0, [{ cle: 'nombre:ames', type: 'nombre', num: r.ames }]) : null
  ].filter((x): x is string => !!x) : [];
  const direct = a.direct.debut !== null && a.direct.fin === null ? { ...a.direct, fin: maintenant } : a.direct;
  ecrire('a', { ...a, jour, direct: { ...direct, ...nombres, dernier: [] }, rapport: { ...r, retenir: r.retenir.trim(), saisies } });
}

/** Remet le direct à zéro (sortie lancée par erreur), tant qu'il n'y a pas de rapport. */
export const annulerDirect = (id: string): void => changer(id, (a) => (a.rapport ? a : { ...a, direct: directVide() }));

export function ajouterMembre(prenom: string, role: string): string | null {
  const nom = prenom.trim();
  if (!nom) return null;
  const id = nouvelId();
  ecrire<Membre>('m', { id, prenom: nom, role: role.trim() });
  return id;
}
export const enregistrerMembre = (m: Membre): void => ecrire('m', { id: m.id, prenom: m.prenom.trim(), role: m.role.trim() });
/** Retire l'équipier partout : son prénom n'est gardé nulle part. */
export function supprimerMembre(id: string): void {
  for (const a of actions()) {
    if (a.equipe.some((e) => e.m === id) || a.binomes.some((b) => b.membres.includes(id)) || a.liste.some((x) => x.qui === id)) ecrire('a', retirer(a, id));
  }
  supprimerFiche(cle('m', id));
}
/** Retire quelqu'un d'une action : équipe, binômes et liste. */
export const retirer = (a: Action, id: string): Action => (id === MOI ? a : {
  ...a, equipe: a.equipe.filter((e) => e.m !== id),
  binomes: a.binomes.map((b) => ({ ...b, membres: b.membres.filter((m) => m !== id) })),
  liste: a.liste.map((x) => (x.qui === id ? { ...x, qui: null } : x))
});

export function enregistrerCampagne(c: Omit<Campagne, 'id'> & { id?: string }): string {
  const id = c.id ?? nouvelId();
  ecrire<Campagne>('c', { id, nom: c.nom.trim(), debut: c.debut, fin: c.fin });
  return id;
}
export function supprimerCampagne(id: string): void {
  for (const a of actions()) if (a.campagne === id) ecrire('a', { ...a, campagne: null });
  supprimerFiche(cle('c', id));
}

export function enregistrerTemoignage(t: Omit<Temoignage, 'id'> & { id?: string }): void {
  if (!t.texte.trim()) return;
  ecrire<Temoignage>('t', { ...t, id: t.id ?? nouvelId(), texte: t.texte.trim(), lieu: t.lieu.trim() });
}
export const supprimerTemoignage = (id: string): void => supprimerFiche(cle('t', id));
