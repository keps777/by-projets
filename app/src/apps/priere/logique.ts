// Logique pure de « Prier » (spec §22) : durées, totaux, phrases du psaume, sujets et personnes.
import { ajouterJours, ecartJours, lundiDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Ligne, Personne, Seance, Sujet } from './modele.ts';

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

export interface Totaux { jour: number; semaine: number; annee: number }

export function totaux(parJour: ReadonlyMap<Jour, number>, auj: Jour): Totaux {
  const somme = (garder: (j: Jour) => boolean) => [...parJour].reduce((t, [j, s]) => (j <= auj && garder(j) ? t + s : t), 0);
  const lundi = lundiDe(auj);
  return { jour: parJour.get(auj) ?? 0, semaine: somme((j) => j >= lundi), annee: somme((j) => j.slice(0, 4) === auj.slice(0, 4)) };
}

// ---- le psaume du jour

/** Ajoute la ligne, ou remplace celle de même clé (à la même place, en gardant son heure). */
export function poserLigne(lignes: readonly Ligne[], ligne: Ligne): Ligne[] {
  return lignes.some((l) => l.cle === ligne.cle) ? lignes.map((l) => (l.cle === ligne.cle ? { ...ligne, heure: l.heure ?? ligne.heure } : l)) : [...lignes, ligne];
}

const sansPoint = (t: string) => t.trim().replace(/[\s.,;:!]+$/, '');
const DETERMINANTS = /^((la|le|les|un|une|des|mon|ma|mes|ce|cet|cette|ces|son|sa|ses|notre|nos|ton|ta|tes)\s|l[’'])/i;

/** « La santé » → « Merci pour la santé » ; une phrase déjà tournée (Merci, Tu, Père…) reste telle quelle. */
export function phraseLibre(saisie: string): string {
  const t = sansPoint(saisie);
  if (!t) return '';
  if (/^(merci|tu |toi |père|seigneur|jésus|je )/i.test(t)) return t;
  if (/^avoir /i.test(t)) return `Merci d’a${t.slice(1)}`;
  return `Merci pour ${DETERMINANTS.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t}`;
}

/** « D'avance » : la même phrase, dite avant de voir la réponse. */
export function phraseAvance(saisie: string): string {
  const t = sansPoint(saisie);
  return t ? `Merci d’avance : ${t}` : '';
}

/** La phrase apprise « avec eux » : l'amorce (sans ses points de suspension) puis les mots de la personne. */
export function phraseAmorcee(amorce: string, suite: string): string {
  const s = sansPoint(suite);
  return s ? `${amorce.replace(/…$/, '')} ${s}` : '';
}

/** Le psaume en texte simple, pour la copie. */
export function composerPsaume(lignes: readonly Ligne[], refrain: string): string {
  return lignes.map((l) => `${l.texte},\n${refrain}`).join('\n\n');
}

// ---- sujets de prière et personnes

/** « J'ai prié pour » ce jour : bascule le jour. */
export function basculerPorte<T extends { porte: Jour[] }>(x: T, jour: Jour): T {
  return { ...x, porte: x.porte.includes(jour) ? x.porte.filter((j) => j !== jour) : [...x.porte, jour].slice(-3650) };
}

const dernier = (x: { porte: Jour[] }) => x.porte.reduce((m, j) => (j > m ? j : m), '');

/** À porter d'abord : ceux pour qui l'on n'a pas prié depuis le plus longtemps. */
export const aPorter = <T extends { porte: Jour[] }>(liste: readonly T[]): T[] => [...liste].sort((a, b) => dernier(a).localeCompare(dernier(b)));

/** Attend-il encore d'être porté aujourd'hui, selon son rythme ? */
export function attendu(x: { porte: Jour[]; rythme?: string }, auj: Jour): boolean {
  if (x.porte.includes(auj)) return false;
  if (x.rythme === 'fois') return !x.porte.length;
  if (x.rythme === 'semaine') return !x.porte.some((j) => j > ajouterJours(auj, -7));
  return true;
}

export const ouverts = (s: readonly Sujet[]) => s.filter((x) => !x.exauce);
export const exauces = (s: readonly Sujet[]) => s.filter((x) => x.exauce).sort((a, b) => b.exauce!.localeCompare(a.exauce!));

/** Ce qui se porte : un sujet ou une personne, dans la même file. */
export interface Porte { id: string; genre: 'sujet' | 'personne'; qui: string; texte: string; porte: Jour[]; rythme?: string }

export function file(sujets: readonly Sujet[], personnes: readonly Personne[]): Porte[] {
  const nom = new Map(personnes.map((p) => [p.id, p.nom]));
  return aPorter<Porte>([
    ...ouverts(sujets).map((s) => ({ id: s.id, genre: 'sujet' as const, qui: s.qui === 'moi' ? 'Moi' : nom.get(s.qui ?? '') ?? '', texte: s.texte, porte: s.porte, rythme: s.rythme })),
    ...personnes.map((p) => ({ id: p.id, genre: 'personne' as const, qui: p.nom, texte: p.pour, porte: p.porte }))
  ]);
}

/** Le mot court d'un porté, pour les résumés : son nom, sinon le début du sujet. */
export const motCourt = (p: Porte): string => p.qui || (p.texte.length > 22 ? `${p.texte.slice(0, 21).trimEnd()}…` : p.texte);

export const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

/** Jours de prière entre la demande et la réponse (au moins 1). */
export const joursJusqua = (cree: Jour, exauce: Jour): number => Math.max(1, ecartJours(cree, exauce));

/** La décision (ou ce qui a été entendu) à remettre sous les yeux. */
export function aObeir(seances: readonly Seance[], auj: Jour): Seance | null {
  const dites = seances.filter((s) => (s.obeir || s.entendu) && s.jour <= auj);
  const derniere = dites.sort((a, b) => a.jour.localeCompare(b.jour) || (a.debut ?? 0) - (b.debut ?? 0)).at(-1);
  return derniere && (!derniere.obei || derniere.obei >= auj) ? derniere : null;
}
