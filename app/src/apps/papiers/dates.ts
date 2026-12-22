// Dates en français et recul d'un nombre de mois.
import { joursDuMois } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juill.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

const parties = (j: Jour) => { const [a, m, d] = j.split('-').map(Number); return { a, m, d, q: d === 1 ? '1er' : String(d) }; };

/** « 14 juin 2027 » */
export const jourLong = (j: Jour): string => { const { a, m, q } = parties(j); return `${q} ${MOIS[m - 1]} ${a}`; };
/** « 14 juin » */
export const jourCourt = (j: Jour): string => { const { m, q } = parties(j); return `${q} ${COURTS[m - 1]}`; };
/** « 14 juin », avec l'année si ce n'est pas celle de `auj`. */
export const jourProche = (j: Jour, auj: Jour): string => (j.slice(0, 4) === auj.slice(0, 4) ? jourCourt(j) : `${jourCourt(j)} ${j.slice(0, 4)}`);
/** « juin 2027 » */
export const moisAn = (j: Jour): string => { const { a, m } = parties(j); return `${COURTS[m - 1]} ${a}`; };

/** Le même jour, `n` mois plus tôt ; un jour qui n'existe pas devient le dernier du mois. */
export function moinsMois(j: Jour, n: number): Jour {
  const { a, m, d } = parties(j);
  const total = a * 12 + (m - 1) - n;
  const mois = `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
  return `${mois}-${String(Math.min(d, joursDuMois(mois))).padStart(2, '0')}`;
}
