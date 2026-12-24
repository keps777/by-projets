// Servir (spec §34) : calculs purs sur les personnes, les épisodes et les conversations.
import { JOURS_LONGS, ecartJours, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { EN_LIGNE, ETAPES, GENRES, STADES, type Chiffres, type Conversation, type Episode, type Etape, type Personne, type Soir, type Stade, type Verset } from './modele.ts';

export const rang = (s: Stade): number => STADES.findIndex((x) => x.id === s);
export const auMoins = (a: Stade, b: Stade): Stade => (rang(a) >= rang(b) ? a : b);
export const initiale = (prenom: string): string => (Array.from(prenom.trim())[0] ?? '?').toLocaleUpperCase('fr');

export const chiffresVides = (): Chiffres => ({ recu: null, repondu: null, discute: null, rencontre: null });
export interface Marche { stade: Stade; libelle: string; n: number; suivi: number; corrige: boolean }
/** Une marche compte les personnes arrivées là ou plus loin, sauf chiffre corrigé pour la semaine. */
export function entonnoir(personnes: Personne[], chiffres: Chiffres | null): Marche[] {
  return STADES.map((s, i) => {
    const suivi = personnes.filter((p) => rang(p.stade) >= i).length;
    const corrige = chiffres?.[s.id];
    return { stade: s.id, libelle: s.marche, n: corrige ?? suivi, suivi, corrige: corrige != null };
  });
}
/** « 40 » → 40 ; vide ou illisible → null (la marche suit les personnes). */
export function nombreSaisi(t: unknown): number | null {
  const s = String(t ?? '').replace(/\s/g, '');
  return /^\d{1,6}$/.test(s) ? Number(s) : null;
}

/** Ceux qui attendent une réponse, le plus ancien d'abord. */
export const enAttente = (personnes: Personne[]): Personne[] =>
  personnes.filter((p) => p.attend).sort((a, b) => a.attend!.localeCompare(b.attend!) || a.cree - b.cree);

export function duree(depuis: Jour, auj: Jour): string {
  const n = Math.max(0, ecartJours(depuis, auj));
  return n === 0 ? 'aujourd’hui' : `${n} jour${n > 1 ? 's' : ''}`;
}

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const moisCourt = (j: Jour): string => MOIS[Number(j.slice(5, 7)) - 1];
/** « 14 mars », avec l'année si ce n'est pas celle d'aujourd'hui. */
export const dateCourte = (j: Jour, auj: Jour): string => `${Number(j.slice(8)) === 1 ? '1er' : Number(j.slice(8))} ${moisCourt(j)}${j.slice(0, 4) === auj.slice(0, 4) ? '' : ` ${j.slice(0, 4)}`}`;
/** « Auj. », « Demain », « Samedi », sinon « 14 mars ». */
export function quandCourt(j: Jour, auj: Jour): string {
  const n = ecartJours(auj, j);
  if (n === 0) return 'Auj.';
  if (n === 1) return 'Demain';
  return n > 1 && n < 7 ? majuscule(JOURS_LONGS[jourSemaine(j)]) : dateCourte(j, auj);
}

export const sousTitre = (p: Personne): string => p.pas || (p.attend ? (p.question ? 'Répondre à sa question' : 'Lui répondre') : 'Prochain pas à choisir');
/** Le jour qui compte pour le classement : une attente vaut « aujourd'hui » au plus tard. */
const echeance = (p: Personne, auj: Jour): Jour | null => (p.attend && (!p.quand || p.quand > auj) ? auj : p.quand);
export function parProchainPas(personnes: Personne[], auj: Jour): { p: Personne; quand: Jour | null }[] {
  return personnes.map((p) => ({ p, quand: echeance(p, auj) }))
    .sort((a, b) => (a.quand ?? '9999').localeCompare(b.quand ?? '9999') || Number(!!b.p.attend) - Number(!!a.p.attend) || a.p.cree - b.p.cree);
}

/** Les prénoms du soir : ceux qu'on a choisis aujourd'hui, sinon les trois pour qui la prière est la plus ancienne. */
export function choixDuSoir(personnes: Personne[], soir: Soir | null, auj: Jour): Personne[] {
  const choisis = soir?.jour === auj ? soir.ids.flatMap((id) => personnes.filter((p) => p.id === id)) : [];
  if (choisis.length) return choisis;
  const ancien = (p: Personne) => p.prie ?? '';
  return [...personnes].sort((a, b) => ancien(a).localeCompare(ancien(b)) || Number(!!b.attend) - Number(!!a.attend) || a.cree - b.cree).slice(0, 3);
}

export const parEtape = (episodes: Episode[]): number[] => ETAPES.map((_, i) => episodes.filter((e) => e.etape === i).length);
/** Non sortis d'abord (date visée, puis les plus avancés), puis ceux en ligne, le plus récent d'abord. */
export function trierEpisodes(episodes: Episode[]): Episode[] {
  return [...episodes].sort((a, b) => Number(a.etape === EN_LIGNE) - Number(b.etape === EN_LIGNE)
    || (a.etape === EN_LIGNE ? b.cree - a.cree : (a.prevu ?? '9999').localeCompare(b.prevu ?? '9999') || b.etape - a.etape || a.cree - b.cree));
}
/** L'étape du prochain épisode à sortir (null : rien en préparation). */
export const etapeEnVue = (episodes: Episode[]): Etape | null => trierEpisodes(episodes).find((e) => e.etape !== EN_LIGNE)?.etape ?? null;
export const etapeSuivante = (e: Etape): Etape => Math.min(EN_LIGNE, e + 1) as Etape;
/** « Film · campus », « Quiz · 14 mars », « Film · idée ». */
export function typeEpisode(e: Episode, auj: Jour): string {
  const suite = e.etape === EN_LIGNE ? 'en ligne' : e.prevu ? dateCourte(e.prevu, auj) : e.pour || ETAPES[e.etape].toLowerCase();
  return `${GENRES[e.genre]} · ${suite}`;
}

export const parRecence = (c: Conversation[]): Conversation[] => [...c].sort((a, b) => b.jour.localeCompare(a.jour) || b.cree - a.cree);
export const estLaDerniere = (c: Conversation, toutes: Conversation[]): boolean => parRecence(toutes.filter((x) => x.personne === c.personne))[0]?.id === c.id;

export const citation = (v: Verset | { texte: string; ref: string }): string => `« ${v.texte} » (${v.ref})`;
export const ajouter = (texte: string, ajout: string): string => (texte.trim() ? `${texte.trimEnd()}\n\n${ajout}` : ajout);
/** WhatsApp sans numéro : c'est l'utilisateur qui choisit le destinataire et qui envoie. */
export const lienWhatsApp = (texte: string): string => `https://wa.me/?text=${encodeURIComponent(texte)}`;
