// Les dates en clair.
import { JOURS_LONGS, ecartJours, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const numero = (j: Jour): string => { const n = Number(j.slice(8, 10)); return n === 1 ? '1er' : String(n); };
export const nomMois = (j: string): string => MOIS[Number(j.slice(5, 7)) - 1];
export const moisCourt = (j: string): string => MOIS_COURTS[Number(j.slice(5, 7)) - 1];
/** « 18 décembre » */
export const dateLongue = (j: Jour): string => `${numero(j)} ${nomMois(j)}`;
/** « Mardi 22 décembre » */
export const jourEtDate = (j: Jour): string => `${majuscule(JOURS_LONGS[jourSemaine(j)])} ${dateLongue(j)}`;
/** « juin 2028 » */
export const moisAnnee = (j: string): string => `${nomMois(j)} ${j.slice(0, 4)}`;
/** « Aujourd’hui », « Hier », « Dimanche », puis la date. */
export function quand(j: Jour, aujourdhui: Jour): string {
  const n = ecartJours(j, aujourdhui);
  if (n === 0) return 'Aujourd’hui';
  if (n === 1) return 'Hier';
  if (n > 1 && n < 7) return majuscule(JOURS_LONGS[jourSemaine(j)]);
  return dateLongue(j);
}
/** « dans 5 jours » */
export function dans(j: Jour, aujourdhui: Jour): string {
  const n = ecartJours(aujourdhui, j);
  return n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`;
}
