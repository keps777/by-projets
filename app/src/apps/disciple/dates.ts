// Les dates en mots (spec §32).
import { JOURS_LONGS, ecartJours, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] as const;
export const MOIS_COURTS = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'] as const;
export const majuscule = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

const numero = (j: Jour) => Number(j.slice(8));
export const moisDuJour = (j: Jour): string => MOIS[Number(j.slice(5, 7)) - 1];
/** « 14 mars » (avec l'année si ce n'est pas celle d'aujourd'hui). */
export const court = (j: Jour, auj: Jour): string => `${numero(j) === 1 ? '1er' : numero(j)} ${moisDuJour(j)}${j.slice(0, 4) === auj.slice(0, 4) ? '' : ` ${j.slice(0, 4)}`}`;
/** « Mardi 22 décembre ». */
export const long = (j: Jour): string => majuscule(`${JOURS_LONGS[jourSemaine(j)]} ${numero(j) === 1 ? '1er' : numero(j)} ${moisDuJour(j)}`);
/** « Aujourd'hui », « Demain », « Samedi », sinon « 14 mars ». */
export function proche(j: Jour, auj: Jour): string {
  const n = ecartJours(auj, j);
  if (n === 0) return 'Aujourd’hui';
  if (n === 1) return 'Demain';
  if (n === -1) return 'Hier';
  return n > 1 && n < 7 ? majuscule(JOURS_LONGS[jourSemaine(j)]) : court(j, auj);
}
/** « 18:30 » → « 18 h 30 », « 07:00 » → « 7 h ». */
export function heureMots(h: string): string {
  const m = h.match(/^(\d{1,2}):(\d{2})$/);
  return m ? `${Number(m[1])} h${m[2] === '00' ? '' : ` ${m[2]}`}` : '';
}
/** « septembre » ou « septembre 2025 » : depuis quand. */
export const moisDepuis = (j: Jour, auj: Jour): string => `${moisDuJour(j)}${j.slice(0, 4) === auj.slice(0, 4) ? '' : ` ${j.slice(0, 4)}`}`;
export const chrono = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
