// Logique pure de « Prier » (spec §22) : durées, totaux, psaume du jour, sujets et personnes.
import { ajouterJours, ecartJours, lundiDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

const deux = (n: number) => String(n).padStart(2, '0');

/** Le chrono : « 04:09 », puis « 1:02:03 ». */
export function dureeChrono(secondes: number): string {
  const s = Math.max(0, Math.floor(secondes));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${deux(m)}:${deux(s % 60)}` : `${deux(m)}:${deux(s % 60)}`;
}

/** Un temps passé, à la minute : « 0 min », « 45 min », « 2 h », « 2 h 05 ». */
export function duree(secondes: number): string {
  const min = Math.max(0, Math.round(secondes / 60));
  const h = Math.floor(min / 60), m = min % 60;
  return !h ? `${m} min` : m ? `${h} h ${deux(m)}` : `${h} h`;
}

export interface Totaux { jour: number; semaine: number; mois: number; annee: number; sept: { jour: Jour; secondes: number }[] }

export function totaux(parJour: ReadonlyMap<Jour, number>, auj: Jour): Totaux {
  const lundi = lundiDe(auj);
  const somme = (garder: (j: Jour) => boolean) => [...parJour].reduce((t, [j, s]) => (j <= auj && garder(j) ? t + s : t), 0);
  return {
    jour: parJour.get(auj) ?? 0,
    semaine: somme((j) => j >= lundi),
    mois: somme((j) => j.slice(0, 7) === auj.slice(0, 7)),
    annee: somme((j) => j.slice(0, 4) === auj.slice(0, 4)),
    sept: Array.from({ length: 7 }, (_, i) => { const jour = ajouterJours(auj, i - 6); return { jour, secondes: parJour.get(jour) ?? 0 }; })
  };
}

// ---- le psaume du jour

export interface Ligne { cle: string; texte: string }

/** Ajoute la ligne, ou remplace celle de même clé (à la même place). */
export function poserLigne(lignes: readonly Ligne[], ligne: Ligne): Ligne[] {
  return lignes.some((l) => l.cle === ligne.cle) ? lignes.map((l) => (l.cle === ligne.cle ? ligne : l)) : [...lignes, ligne];
}

const sansPoint = (t: string) => t.trim().replace(/[\s.,;:!]+$/, '');

/** La phrase d'une invitation, avec les mots ajoutés s'il y en a. */
export function phraseInvitation(amorce: string, detail = ''): string {
  const d = sansPoint(detail);
  return d ? `${amorce} : ${d}` : amorce;
}

const DETERMINANTS = /^((la|le|les|un|une|des|mon|ma|mes|ce|cet|cette|ces|son|sa|ses|notre|nos|ton|ta|tes)\s|l[’'])/i;

/** « La santé » → « Merci pour la santé » ; une phrase déjà tournée (Merci, Tu, Père…) reste telle quelle. */
export function phraseLibre(saisie: string): string {
  const t = sansPoint(saisie);
  if (!t) return '';
  if (/^(merci|tu |toi |père|seigneur|jésus|je )/i.test(t)) return t;
  if (/^avoir /i.test(t)) return `Merci d’a${t.slice(1)}`;
  return `Merci pour ${DETERMINANTS.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t}`;
}

/** La phrase d'une prière apprise « avec eux » : l'amorce puis les mots de la personne. */
export function phraseAmorcee(amorce: string, suite: string): string {
  const s = sansPoint(suite);
  return s ? `${amorce} ${s}` : '';
}

/** Le psaume en texte simple, pour la copie. */
export function composerPsaume(lignes: readonly Ligne[], refrain: string): string {
  return lignes.map((l) => `${l.texte},\n${refrain}`).join('\n\n');
}

// ---- sujets de prière et personnes

export interface Sujet { id: string; texte: string; cree: Jour; porte: Jour[]; exauce?: Jour; reponse?: string }
export interface Personne { id: string; nom: string; cercle: string; pour: string; porte: Jour[] }

export const CERCLES = ['Famille', 'Frères et sœurs', 'Conducteurs', 'Disciples', 'Âmes', 'Amis', 'Autres'] as const;

/** « J'ai prié pour » aujourd'hui : bascule le jour (on garde les 90 derniers). */
export function basculerPorte<T extends { porte: Jour[] }>(x: T, jour: Jour): T {
  return { ...x, porte: x.porte.includes(jour) ? x.porte.filter((j) => j !== jour) : [...x.porte, jour].slice(-90) };
}

/** À porter d'abord : ceux pour qui l'on n'a pas prié depuis le plus longtemps. */
export function aPorter<T extends { porte: Jour[]; id: string }>(liste: readonly T[]): T[] {
  const dernier = (x: T) => x.porte.reduce((m, j) => (j > m ? j : m), '');
  return [...liste].sort((a, b) => dernier(a).localeCompare(dernier(b)));
}

export const ouverts = (s: readonly Sujet[]) => s.filter((x) => !x.exauce);
export const exauces = (s: readonly Sujet[]) => s.filter((x) => x.exauce).sort((a, b) => b.exauce!.localeCompare(a.exauce!));

const jours = (n: number) => `${n} jour${n > 1 ? 's' : ''}`;

export function depuis(cree: Jour, auj: Jour): string {
  const n = ecartJours(cree, auj);
  return n <= 0 ? 'demandé aujourd’hui' : `depuis ${jours(n)}`;
}

export function apres(cree: Jour, exauce: Jour): string {
  const n = ecartJours(cree, exauce);
  return n <= 0 ? 'le jour même' : `après ${jours(n)} de prière`;
}
