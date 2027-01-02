// Lecture et écriture des retraites, fiches « retraites:r: » ; le temps prié va au point PA (spec §20, §39).
import { nouvelId } from '@core/ids.ts';
import type { Jour } from '@core/types.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { maintenantLocal } from '../../data/temps.svelte.ts';
import { toasts } from '../../ui/toast.svelte.ts';
import { ecrireFiche, enregistrerTemps, fiches, lireFiche, PREFIXES, supprimerFiche } from '../commun/donnees.ts';
import type { Objectif } from './semaine.ts';
import * as cours from './cours.ts';
import { enCours } from './logique.ts';
import { completer, type Bloc, type Cours, type Element, type Engagement, type Retraite } from './modele.ts';

const P = `${PREFIXES.retraites}r:`;

const OBJECTIF = `${PREFIXES.retraites}objectif`;
/** Le temps de retraite visé par semaine (spec §39.9), ou null. */
export function objectif(): Objectif | null {
  const o = lireFiche<Objectif>(OBJECTIF);
  return o && o.minutes > 0 ? o : null;
}
/** 0 : plus d'objectif. La date du premier choix est gardée. */
export const fixerObjectif = (minutes: number): void => ecrireFiche(OBJECTIF, { minutes, depuis: objectif()?.depuis ?? maintenantLocal().jour });

export const retraites = (): Retraite[] => fiches<Retraite>(P).map((f) => completer(f.valeur));
export const retraite = (id: string): Retraite | null => retraites().find((r) => r.id === id) ?? null;

const garder = (r: Retraite) => ecrireFiche(P + r.id, r);
function sur(id: string, f: (r: Retraite) => Partial<Retraite> | null): void {
  const r = retraite(id);
  const champs = r && f(r);
  if (r && champs) garder({ ...r, ...champs });
}

export interface Prevue { jour: Jour; heure: number; lieu: string; intention: string; sujets: Element[]; blocs: Bloc[] }

export function creer(p: Prevue): string {
  const id = nouvelId();
  garder(completer({ ...p, id, creeLe: maintenantLocal().jour }));
  return id;
}
export const modifier = (id: string, champs: Partial<Prevue & { bilan: string; engagements: Engagement[]; recus: Retraite['recus'] }>) => sur(id, () => champs);
/** Le temps déjà noté au rapport reste. */
export const supprimer = (id: string): void => supprimerFiche(P + id);

/** Commence la retraite, datée d'aujourd'hui ; faux si une autre est en cours ou s'il n'y a pas de bloc. */
export function commencer(id: string): boolean {
  const r = retraite(id);
  if (!r || r.close || !r.blocs.length || enCours(retraites())) return false;
  const { jour, minutes } = maintenantLocal();
  garder({ ...r, jour, heure: Math.floor(minutes), cours: cours.commencer(r.blocs, Date.now(), { jour: r.jour, heure: r.heure }) });
  return true;
}
export const annulerDepart = (id: string) => sur(id, (r) => (r.cours && !r.close ? { ...r.cours.avant, cours: null } : null));

const surCours = (id: string, f: (c: Cours, maintenant: number) => Cours) => sur(id, (r) => (r.cours && !r.close ? { cours: f(r.cours, Date.now()) } : null));
export const pauser = (id: string) => surCours(id, cours.pauser);
export const reprendre = (id: string) => surCours(id, cours.reprendre);
export const allerAuBloc = (id: string, bloc: string) => surCours(id, (c, t) => cours.aller(c, bloc, t));
export const prolonger = (id: string, minutes: number) =>
  sur(id, (r) => (r.cours ? { blocs: r.blocs.map((b) => (b.id === cours.blocDe(r.cours!, r.blocs).id ? { ...b, minutes: b.minutes + minutes } : b)) } : null));

export function noterRecu(id: string, texte: string): void {
  const t = texte.trim();
  if (!t) return;
  sur(id, (r) => ({ recus: [...r.recus, { id: nouvelId(), texte: t, bloc: r.cours ? cours.blocDe(r.cours, r.blocs).titre : '', minutes: Math.floor(maintenantLocal().minutes) }] }));
}

/** Le temps prié proposé à la clôture, en minutes (blocs de prière, plafonnés à leur durée prévue). */
export const minutesPriees = (r: Retraite): number => Math.round(cours.secondes(r, Date.now(), 'priere', true) / 60);
/** La saisie au rapport existe-t-elle encore ? (On a pu la retirer depuis Luther Life.) */
export const dejaNotee = (r: Retraite): boolean => !!r.saisie && !!magasin.trouver('saisies', r.saisie.id);

/** Note le temps prié au point PA, une seule fois par retraite. Rend vrai si une saisie existe ensuite. */
export function noterPriere(id: string, minutes: number): boolean {
  const r = retraite(id);
  if (!r) return false;
  if (dejaNotee(r)) return true;
  const m = Math.round(minutes);
  if (!(m > 0)) return false;
  const jour = r.jour > maintenantLocal().jour ? maintenantLocal().jour : r.jour;
  const saisie = enregistrerTemps('PA', jour, m * 60);
  if (!saisie) { toasts.dire('Temps non noté : relie le point « PA » à un projet dans les Réglages.', 5000); return false; }
  garder({ ...r, saisie: { id: saisie, minutes: m } });
  return true;
}
export function retirerPriere(id: string): void {
  sur(id, (r) => {
    if (r.saisie) magasin.supprimer('saisies', r.saisie.id);
    return { saisie: null };
  });
}

/** Arrête le chrono avant le bilan. */
export const terminer = pauser;

export function cloturer(id: string, minutes: number | null): void {
  sur(id, (r) => ({ cours: r.cours ? cours.pauser(r.cours, Date.now()) : null, close: r.close ?? maintenantLocal().jour }));
  if (minutes !== null) noterPriere(id, minutes);
}

/** Les jours où « Me proposer une retraite de 24 h » (Luther Life) a posé des blocs au Fil. */
export function joursPosesAuFil(): Jour[] {
  const taches = new Set(magasin.lignes.taches.filter((t) => t.actif && t.titre.startsWith('Retraite · ')).map((t) => t.id));
  return magasin.lignes.occurrences.filter((o) => o.tache_id && taches.has(o.tache_id)).map((o) => o.jour);
}
