import type { Jour } from '@core/types.ts';

const midi = (j: Jour) => new Date(`${j}T12:00:00Z`);
const format = (j: Jour, o: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat('fr-CA', { timeZone: 'UTC', ...o }).format(midi(j));
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** « Lundi 21 décembre ». */
export const jourLong = (j: Jour): string => majuscule(format(j, { weekday: 'long', day: 'numeric', month: 'long' }));
/** « Décembre 2026 ». */
export const moisLong = (j: Jour): string => majuscule(format(j, { month: 'long', year: 'numeric' }));
/** « 21 décembre ». */
export const jourMois = (j: Jour): string => format(j, { day: 'numeric', month: 'long' });
/** « vendredi 22 janvier ». */
export const jourSemaineMois = (j: Jour): string => format(j, { weekday: 'long', day: 'numeric', month: 'long' });
/** « Décembre ». */
export const mois = (j: Jour): string => majuscule(format(j, { month: 'long' }));
/** « déc. ». */
export const moisCourt = (j: Jour): string => format(j, { month: 'short' });
