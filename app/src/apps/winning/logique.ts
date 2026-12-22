// Calculs purs de Winning (spec §29) : modèles, dates, comptes, avancement.
export type Etape = 'seme' | 'reflechit' | 'revoir' | 'cru';
export const ETAPES: { cle: Etape; nom: string }[] = [
  { cle: 'seme', nom: 'Semé' }, { cle: 'reflechit', nom: 'Réfléchit' }, { cle: 'revoir', nom: 'Veut revoir' }, { cle: 'cru', nom: 'A cru' }
];
export const nomEtape = (e: Etape) => ETAPES.find((x) => x.cle === e)?.nom ?? e;

export interface Suite { texte: string; jour: string | null; heure: string | null }
/** Une personne suivie : un prénom et la prochaine étape, rien d'autre. */
export interface Personne { prenom: string; suite: Suite | null; faites: { texte: string; jour: string }[] }
/** Une conversation notée ; volontairement sans prénom. */
export interface Semence { jour: string; etape: Etape; projet: string | null; minutes: number; don: string | null; saisies: string[] }
export interface Projet { nom: string; objectif: number; unite: 'conversations' | 'jours' }

export interface Avec<T> { id: string; v: T }

export const SUITES_PROPOSEES = ['Revoir', 'Prier', 'Offrir l’Évangile'];
export const CHEMIN_PROPOSE = [
  { texte: 'Lire l’Évangile de Jean ensemble', quand: 'Si la personne le souhaite' },
  { texte: 'Rencontrer l’église', quand: 'À son rythme' }
];

const UN_JOUR = 86_400_000;
const midi = (jour: string) => Date.parse(`${jour}T12:00:00Z`);
export const ecartJours = (de: string, a: string) => Math.round((midi(a) - midi(de)) / UN_JOUR);
const fr = (jour: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-CA', { ...o, timeZone: 'UTC' }).format(midi(jour));
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** « Aujourd’hui », « Demain », « Jeudi » (dans la semaine), sinon « 12 janv. ». */
export function nomDuJour(jour: string, auj: string): string {
  const n = ecartJours(auj, jour);
  if (n === 0) return 'Aujourd’hui';
  if (n === 1) return 'Demain';
  if (n === -1) return 'Hier';
  return n > 1 && n < 7 ? majuscule(fr(jour, { weekday: 'long' })) : fr(jour, { day: 'numeric', month: 'short' });
}
export const dateLongue = (jour: string) => majuscule(fr(jour, { weekday: 'long', day: 'numeric', month: 'long' }));
export const dateCourte = (jour: string) => fr(jour, { day: 'numeric', month: 'long' });
/** « 17:00 » → « 17 h », « 17:30 » → « 17 h 30 ». */
export const heureLisible = (h: string) => { const [a, b] = h.split(':'); return `${Number(a)} h${b && b !== '00' ? ' ' + b : ''}`; };
export function quand(s: Suite, auj: string): string {
  const heure = s.heure ? heureLisible(s.heure) : '';
  if (!s.jour) return heure;
  return [nomDuJour(s.jour, auj), heure].filter(Boolean).join(', ');
}

/** À voir dans les sept jours (un rendez-vous dépassé reste à voir). */
export const aVoirCetteSemaine = (p: Personne, auj: string) => !!p.suite?.jour && ecartJours(auj, p.suite.jour) < 7;

/** Les personnes datées d'abord (la plus proche en tête), puis les autres par prénom. */
export function parEcheance<T extends Avec<Personne>>(liste: T[]): T[] {
  const cle = (p: Personne) => (p.suite?.jour ? `0${p.suite.jour}${p.suite.heure ?? '99'}` : `1${p.prenom.toLocaleLowerCase('fr')}`);
  return [...liste].sort((a, b) => cle(a.v).localeCompare(cle(b.v)));
}

/** À montrer sur l'accueil : ce qui est dû (deux au plus), sinon le prochain rendez-vous. */
export function aAfficherAujourdhui<T extends Avec<Personne>>(liste: T[], auj: string): T[] {
  const dates = parEcheance(liste).filter((p) => p.v.suite?.jour);
  const dus = dates.filter((p) => p.v.suite!.jour! <= auj);
  return dus.length ? dus.slice(0, 2) : dates.slice(0, 1);
}

export function bilan(semences: Semence[]) {
  return { graines: semences.length, conversations: semences.filter((s) => s.etape !== 'seme').length, decisions: semences.filter((s) => s.etape === 'cru').length };
}

export function avancement(id: string, p: Projet, semences: Semence[]) {
  const siennes = semences.filter((s) => s.projet === id);
  const fait = p.unite === 'jours' ? new Set(siennes.map((s) => s.jour)).size : siennes.length;
  const part = p.objectif > 0 ? Math.min(1, fait / p.objectif) : 0;
  return { fait, part, pourcent: Math.round(part * 100), texte: `${fait} ${p.unite === 'jours' ? (fait > 1 ? 'jours' : 'jour') : fait > 1 ? 'conversations' : 'conversation'} sur ${p.objectif}` };
}

export const initiale = (prenom: string) => (prenom.trim()[0] ?? '?').toLocaleUpperCase('fr');

/** Lien saisi à la main : on ajoute « https:// » s'il manque ; un texte avec des espaces reste un texte. */
export function normaliserLien(saisi: string): string {
  const t = saisi.trim();
  if (!t || /\s/.test(t) || /^[a-z][a-z0-9+.-]*:/i.test(t)) return t;
  return /^[^/]+\.[a-z]{2,}(\/|$)/i.test(t) ? `https://${t}` : t;
}
