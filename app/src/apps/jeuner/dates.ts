// Dates et heures, en français (fonctions pures).
import type { Jour } from '@core/types.ts';

const midi = (j: Jour) => new Date(`${j}T12:00:00Z`);
const iso = (d: Date): Jour => d.toISOString().slice(0, 10);
const format = (j: Jour, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-CA', { timeZone: 'UTC', ...o }).format(midi(j));
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export const ajouterJours = (j: Jour, n: number): Jour => iso(new Date(midi(j).getTime() + n * 86_400_000));
export const ecart = (a: Jour, b: Jour): number => Math.round((midi(b).getTime() - midi(a).getTime()) / 86_400_000);

/** Même quantième `n` mois plus tard, ramené à la fin du mois s'il n'existe pas. */
export function ajouterMois(j: Jour, n: number): Jour {
  const [a, m, q] = j.split('-').map(Number);
  const dernier = new Date(Date.UTC(a, m - 1 + n + 1, 0)).getUTCDate();
  return iso(new Date(Date.UTC(a, m - 1 + n, Math.min(q, dernier), 12)));
}

export const jourLong = (j: Jour): string => majuscule(format(j, { weekday: 'long', day: 'numeric', month: 'long' }));
export const jourCourt = (j: Jour): string => format(j, { day: 'numeric', month: 'short' });
export const jourMois = (j: Jour): string => format(j, { day: 'numeric', month: 'long' });
export const nomJour = (j: Jour): string => format(j, { weekday: 'long' });
export const nomMois = (j: Jour): string => format(j, { month: 'long' });
export const moisCourt = (j: Jour): string => format(j, { month: 'short' });
export const quantieme = (j: Jour): number => Number(j.slice(8, 10));

/** « 6 h », « 6 h 12 ». */
export const heure = (minutes: number): string => {
  const m = Math.floor(minutes % 60);
  return `${Math.floor(minutes / 60)} h${m ? ' ' + String(m).padStart(2, '0') : ''}`;
};

/** « dans 1 h 20 », « dans 12 min ». */
export const dans = (minutes: number): string => {
  const m = Math.max(1, Math.ceil(minutes));
  return m < 60 ? `dans ${m} min` : `dans ${heure(m)}`;
};
