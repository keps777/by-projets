// Dates affichées de « Donner ».
import { ajouterJours, ecartJours, lundiDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

const format = (jour: Jour, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-CA', { ...o, timeZone: 'UTC' }).format(new Date(`${jour}T12:00:00Z`));
const numero = (jour: Jour) => { const n = Number(jour.slice(8, 10)); return n === 1 ? '1er' : String(n); };
export const nomMois = (i: number): string => format(`2000-${String(i + 1).padStart(2, '0')}-15`, { month: 'long' });

export const dateCourte = (jour: Jour): string => `${numero(jour)} ${format(jour, { month: 'short' })}`;
export const dateLongue = (jour: Jour): string => `${numero(jour)} ${format(jour, { month: 'long' })}`;

/** « Semaine du 21 au 27 décembre » (ou « du 28 décembre au 3 janvier »). */
export function libelleSemaine(auj: Jour): string {
  const de = lundiDe(auj), a = ajouterJours(de, 6);
  return de.slice(0, 7) === a.slice(0, 7) ? `Semaine du ${numero(de)} au ${dateLongue(a)}` : `Semaine du ${dateLongue(de)} au ${dateLongue(a)}`;
}

/** Le jour vu d'aujourd'hui : « demain », « jeudi », « en retard », « 3 janv. ». */
export function libelleJour(jour: Jour, auj: Jour): string {
  const e = ecartJours(auj, jour);
  if (e === 0) return 'aujourd’hui';
  if (e === 1) return 'demain';
  if (e === -1) return 'hier';
  if (e > 1 && e < 7) return format(jour, { weekday: 'long' });
  return dateCourte(jour);
}
