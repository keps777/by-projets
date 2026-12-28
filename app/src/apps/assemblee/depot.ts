// Lecture et écriture des fiches « assemblee: » (spec §43). Aucun point du rapport : rien n'y est envoyé.
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { PREFIXES, ecrireFiche, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { basculerPresence, programmeSuivant } from './logique.ts';
import { completerRencontre, SANS_MULTIPLICATION, type Etape, type Multiplication, type Personne, type Reglage, type Rencontre, type Sujet } from './modele.ts';

const P = PREFIXES.assemblee;
const REGLAGE = `${P}reglage`, R = `${P}r:`, Q = `${P}p:`, S = `${P}s:`;

export const reglage = (): Reglage | null => {
  const r = lireFiche<Reglage>(REGLAGE);
  return r ? { ...r, multiplication: { ...SANS_MULTIPLICATION, ...r.multiplication } } : null;
};
export const rencontres = (): Rencontre[] => fiches<Rencontre>(R).map((f) => completerRencontre(f.valeur));
export const rencontre = (id: string): Rencontre | null => rencontres().find((r) => r.id === id) ?? null;
export const personnes = (): Personne[] => fiches<Personne>(Q).map((f) => f.valeur).sort((a, b) => a.prenom.localeCompare(b.prenom, 'fr'));
export const sujets = (): Sujet[] => fiches<Sujet>(S).map((f) => f.valeur);

export const garderReglage = (r: Omit<Reglage, 'multiplication'>): void =>
  ecrireFiche<Reglage>(REGLAGE, { ...r, multiplication: reglage()?.multiplication ?? SANS_MULTIPLICATION });
export function multiplier(champs: Partial<Multiplication>): void {
  const r = reglage();
  if (r) ecrireFiche<Reglage>(REGLAGE, { ...r, multiplication: { ...r.multiplication, ...champs } });
}

const garderRencontre = (r: Rencontre) => ecrireFiche(R + r.id, r);
/** Donne une identité à la rencontre proposée par la série (sans effet si elle en a une). */
export function preparer(r: Rencontre): string {
  if (r.id) return r.id;
  const id = nouvelId();
  garderRencontre({ ...r, id });
  return id;
}
export function modifierRencontre(id: string, champs: Partial<Rencontre>): void {
  const r = rencontre(id);
  if (r) garderRencontre({ ...r, ...champs });
}
export const supprimerRencontre = (id: string): void => supprimerFiche(R + id);

/** La rencontre a eu lieu ; vécue en avance, elle prend la date d'aujourd'hui. */
export function terminer(id: string): void {
  const r = rencontre(id);
  if (!r) return;
  const attendus = personnes().filter((p) => p.etape !== 'invite').map((p) => p.id);
  garderRencontre({ ...r, tenue: true, sautee: false, attendus, jour: r.jour > aujourdhui() ? aujourdhui() : r.jour });
}
export function sauter(r: Rencontre): void { modifierRencontre(preparer(r), { sautee: true }); }

/** Une rencontre passée qu'on n'avait pas notée : gardée comme tenue, à compléter ensuite. */
export function noterPassee(jour: string): string {
  const deja = rencontres().find((r) => r.jour === jour && !r.sautee);
  if (deja) { if (!deja.tenue) terminer(deja.id); return deja.id; }
  const g = reglage(), id = nouvelId();
  garderRencontre(completerRencontre({ id, jour, heure: g?.heure ?? '', lieu: g?.lieu ?? '', programme: programmeSuivant(rencontres()), tenue: true }));
  return id;
}

export type Saisie = { prenom: string; etape: Etape; pas: string };
export function ajouterPersonne(s: Saisie): string {
  const id = nouvelId();
  ecrireFiche<Personne>(Q + id, { id, prenom: s.prenom.trim(), etape: s.etape, pas: s.pas.trim(), depuis: aujourdhui(), rappele: null });
  return id;
}
/** Un prénom corrigé suit dans « qui fait quoi » des rencontres à venir. */
export function modifierPersonne(id: string, champs: Partial<Personne>): void {
  const p = lireFiche<Personne>(Q + id);
  if (!p) return;
  ecrireFiche<Personne>(Q + id, { ...p, ...champs });
  const neuf = champs.prenom;
  if (!neuf || neuf === p.prenom || personnes().some((x) => x.prenom === p.prenom)) return;
  for (const r of rencontres()) {
    if (!r.tenue && r.programme.some((m) => m.qui === p.prenom)) garderRencontre({ ...r, programme: r.programme.map((m) => (m.qui === p.prenom ? { ...m, qui: neuf } : m)) });
  }
}
/** Retire le prénom et le prochain pas. Les comptes des rencontres tenues restent. */
export function supprimerPersonne(id: string): void {
  const p = lireFiche<Personne>(Q + id);
  supprimerFiche(Q + id);
  if (reglage()?.multiplication.animateur === id) multiplier({ animateur: '' });
  const homonyme = !p || personnes().some((x) => x.prenom === p.prenom);
  const autres = (l: string[]) => l.filter((x) => x !== id);
  for (const r of rencontres()) {
    const qui = !homonyme && r.programme.some((m) => m.qui === p.prenom);
    const attendue = !r.tenue && r.presents.includes(id);
    if (!qui && !attendue) continue;
    garderRencontre({
      ...r,
      programme: qui ? r.programme.map((m) => (m.qui === p.prenom ? { ...m, qui: '' } : m)) : r.programme,
      ...(attendue ? { presents: autres(r.presents), nouveaux: autres(r.nouveaux) } : {})
    });
  }
}

export function presence(rencontreId: string, personneId: string): void {
  const toutes = rencontres(), r = toutes.find((x) => x.id === rencontreId), p = lireFiche<Personne>(Q + personneId);
  if (!r || !p) return;
  const suite = basculerPresence(r, p, toutes);
  garderRencontre(suite.rencontre);
  if (suite.personne !== p) ecrireFiche(Q + p.id, suite.personne);
}
/** Quelqu'un de nouveau pendant la rencontre : ajouté et marqué présent. */
export function accueillir(rencontreId: string, prenom: string): void {
  if (!prenom.trim() || !rencontre(rencontreId)) return;
  presence(rencontreId, ajouterPersonne({ prenom, etape: 'invite', pas: '' }));
}

export function ajouterSujet(texte: string): void {
  const t = texte.trim(), id = nouvelId();
  if (t) ecrireFiche<Sujet>(S + id, { id, texte: t, jour: aujourdhui(), exauce: null });
}
export function exaucer(id: string): void {
  const s = lireFiche<Sujet>(S + id);
  if (s) ecrireFiche<Sujet>(S + id, { ...s, exauce: s.exauce ? null : aujourdhui() });
}
export const supprimerSujet = (id: string): void => supprimerFiche(S + id);
