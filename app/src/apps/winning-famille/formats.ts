// Dates en français (spec §31).
import type { Jour } from '@core/types.ts';
import { ecartJours } from '@core/dates.ts';

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-CA', { ...o, timeZone: 'UTC' });
const LONG = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
const COURT = fmt({ day: 'numeric', month: 'short' });
const MOIS = fmt({ month: 'short' });
const JOUR = fmt({ weekday: 'long' });
const d = (j: Jour) => new Date(`${j}T12:00:00Z`);
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export const jourLong = (j: Jour): string => majuscule(LONG.format(d(j)));
export const jourCourt = (j: Jour): string => COURT.format(d(j));
export const moisCourt = (j: Jour): string => MOIS.format(d(j));

/** « aujourd’hui », « demain », « samedi », « hier », puis « 6 déc. ». */
export function quand(j: Jour, aujourdhui: Jour): string {
  const n = ecartJours(aujourdhui, j);
  if (n === 0) return 'aujourd’hui';
  if (n === 1) return 'demain';
  if (n === -1) return 'hier';
  if (Math.abs(n) < 7) return JOUR.format(d(j)) + (n < 0 ? ' dernier' : '');
  return jourCourt(j);
}
