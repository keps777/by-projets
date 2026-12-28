// Les mots d'« Agents IA » (spec §44).
import { ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Etat } from './logique.ts';

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export function dateCourte(j: Jour, annee = false): string {
  const [a, m, d] = j.split('-').map(Number);
  return `${d === 1 ? '1er' : d} ${MOIS[m - 1]}${annee ? ` ${a}` : ''}`;
}
export function ilYa(j: Jour, jour: Jour): string {
  const n = ecartJours(j, jour);
  return n <= 0 ? 'aujourd’hui' : n === 1 ? 'hier' : `il y a ${n} jours`;
}
export const rythmeMots = (n: number): string => (n === 1 ? 'chaque jour' : n === 7 ? 'chaque semaine' : n === 14 ? 'toutes les 2 semaines' : n === 30 ? 'chaque mois' : `tous les ${n} jours`);
export function etatMots(etat: Etat, derniere: Jour | null, jour: Jour): string {
  if (etat === 'jamais' || !derniere) return 'Pas encore de veille';
  if (etat === 'a-jour') return `À jour · ${ilYa(derniere, jour)}`;
  return `Veille attendue · la dernière ${ilYa(derniere, jour)}`;
}
