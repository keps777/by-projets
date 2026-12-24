// Les dates en mots (spec §35).
import { JOURS_COURTS, JOURS_LONGS, jourSemaine } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const majuscule = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
const numero = (j: Jour): string => (Number(j.slice(8)) === 1 ? '1er' : String(Number(j.slice(8))));
export const jourCourt = (j: Jour): string => JOURS_COURTS[jourSemaine(j)].replace('.', '');
/** « 24 décembre » (avec l'année si ce n'est pas celle d'aujourd'hui). */
export const court = (j: Jour, auj: Jour): string => `${numero(j)} ${MOIS[Number(j.slice(5, 7)) - 1]}${j.slice(0, 4) === auj.slice(0, 4) ? '' : ` ${j.slice(0, 4)}`}`;
/** « Jeudi 24 décembre ». */
export const long = (j: Jour, auj: Jour): string => `${majuscule(JOURS_LONGS[jourSemaine(j)])} ${court(j, auj)}`;
export const chaqueSemaine = (j: Jour): string => `Chaque ${JOURS_LONGS[jourSemaine(j)]}`;
/** « 18:30 » → « 18 h 30 », « 07:00 » → « 7 h ». */
export function heureMots(h: string): string {
  const m = h.match(/^(\d{1,2}):(\d{2})$/);
  return m ? `${Number(m[1])} h${m[2] === '00' ? '' : ` ${m[2]}`}` : '';
}
/** « 1 jour », « 5 jours », « 3 semaines », « 4 mois ». */
export function duree(jours: number): string {
  if (jours < 14) return `${jours} jour${jours > 1 ? 's' : ''}`;
  if (jours < 61) return `${Math.floor(jours / 7)} semaines`;
  if (jours < 365) return `${Math.floor(jours / 30)} mois`;
  return jours < 730 ? '1 an' : `${Math.floor(jours / 365)} ans`;
}
export const initiale = (prenom: string): string => (Array.from(prenom.trim())[0] ?? '?').toUpperCase();
