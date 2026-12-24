// Travailler et Créer : les travaux, les réunions, les créations (spec §37).
import { JOURS_LONGS, ecartJours, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { adresseSure } from './adresses.ts';

export interface Travail { id: string; nom: string; lien: string; note: string; touche: number; fini: boolean }
export interface Reunion { id: string; nom: string; jour: Jour; heure: number; lien: string }
export interface Creation { id: string; nom: string; atelier: string; lien: string; echeance: Jour | null; etape: number; note: string; touche: number; fini: boolean }

/** En cours, le dernier repris d'abord. */
export const enCours = <T extends { touche: number; fini: boolean }>(liste: T[]): T[] => liste.filter((t) => !t.fini).sort((a, b) => b.touche - a.touche);
export const finis = <T extends { touche: number; fini: boolean }>(liste: T[]): T[] => liste.filter((t) => t.fini).sort((a, b) => b.touche - a.touche);

export function reunions(liste: Reunion[], jour: Jour): { aujourdhui: Reunion[]; suivantes: Reunion[]; passees: Reunion[] } {
  const triees = [...liste].sort((a, b) => a.jour.localeCompare(b.jour) || a.heure - b.heure);
  return { aujourdhui: triees.filter((r) => r.jour === jour), suivantes: triees.filter((r) => r.jour > jour), passees: triees.filter((r) => r.jour < jour).reverse() };
}

export const enHeure = (minutes: number): string => `${Math.floor(minutes / 60)} h${minutes % 60 ? ' ' + String(minutes % 60).padStart(2, '0') : ''}`;
export const enMinutes = (hhmm: string): number | null => {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm);
  return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
};
export const enChamp = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export const court = (texte: string, n: number): string => (texte.length > n ? texte.slice(0, n - 1).trimEnd() + '…' : texte);

/** Le nom de l'outil d'un lien : celui d'un outil connu au même hôte, sinon le domaine. */
export function outilDe(lien: string, outils: { nom: string; url: string }[]): string {
  const url = adresseSure(lien);
  if (!url || !/^https?:/.test(url)) return '';
  const hote = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const h = hote(url);
  return outils.find((o) => hote(o.url) === h)?.nom ?? h;
}

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juill.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
/** « Aujourd’hui », « Demain », « samedi », « 12 janv. » — ou « En retard » pour une échéance passée. */
export function quand(j: Jour, jour: Jour): string {
  const n = ecartJours(jour, j);
  if (n === 0) return 'Aujourd’hui';
  if (n === 1) return 'Demain';
  if (n === -1) return 'Hier';
  if (n > 1 && n < 7) return JOURS_LONGS[jourSemaine(j)];
  const [an, mois, q] = j.split('-').map(Number);
  return `${q === 1 ? '1er' : q} ${MOIS[mois - 1]}${an === Number(jour.slice(0, 4)) ? '' : ' ' + an}`;
}

/** Coupe un nom en lignes d'au plus `large` signes (la dernière prend « … » s'il en reste). */
export function enLignes(texte: string, large: number, max: number): string[] {
  const lignes: string[] = [];
  for (const mot of texte.trim().split(/\s+/)) {
    const derniere = lignes[lignes.length - 1];
    if (derniere !== undefined && `${derniere} ${mot}`.length <= large) lignes[lignes.length - 1] = `${derniere} ${mot}`;
    else lignes.push(mot);
  }
  const reste = lignes.length > max;
  return lignes.slice(0, max).map((l, i) => court(reste && i === max - 1 ? `${l} …` : l, large));
}
