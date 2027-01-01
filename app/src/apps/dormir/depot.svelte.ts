// Les fiches de « Dormir » (spec §50) : réglages, nuit en cours, nuits, gestes du soir.
import type { Jour } from '@core/types.ts';
import { PREFIXES, ecrireFiche, fiches, lireFiche, supprimerFiche } from '../commun/donnees.ts';
import { ajouterJours } from '@core/dates.ts';
import { COURTE, DEFAUT, LONGUE, jourDe, minutes, type Nuit, type Reglages } from './logique.ts';
import { oublier, refleter } from './rapport.ts';

const P = PREFIXES.dormir;
const NUIT = `${P}nuit:`;
const ENCOURS = `${P}encours`;

export const reglages = (): Reglages => ({ ...DEFAUT, ...lireFiche<Partial<Reglages>>(`${P}reglages`) });
export const regler = (r: Partial<Reglages>): void => ecrireFiche(`${P}reglages`, { ...reglages(), ...r });

export const nuits = (): Nuit[] => fiches<Nuit>(NUIT).map((f) => f.valeur);
export const nuit = (coucher: string): Nuit | null => lireFiche<Nuit>(NUIT + coucher);

/** L'heure du coucher notée par « Je vais dormir », ou null. */
export const auLit = (): string | null => lireFiche<{ coucher: string }>(ENCOURS)?.coucher ?? null;
export const coucher = (le = new Date()): void => ecrireFiche(ENCOURS, { coucher: le.toISOString() });
export const annulerCoucher = (): void => supprimerFiche(ENCOURS);

/** « Je suis levé » : note la nuit. `trop-courte` : rien ; `trop-longue` : les heures sont à préciser. */
export function lever(le = new Date()): { issue: 'notee' | 'trop-courte' | 'trop-longue' | 'rien'; coucher?: string } {
  const debut = auLit();
  if (!debut) return { issue: 'rien' };
  const n = { coucher: debut, lever: le.toISOString() };
  if (minutes(n) > LONGUE) return { issue: 'trop-longue', coucher: debut };
  annulerCoucher();
  if (minutes(n) < COURTE) return { issue: 'trop-courte' };
  garder(n);
  return { issue: 'notee', coucher: debut };
}

/** Écrit une nuit (à la place de `ancienne`, si on corrige) et met le rapport d'accord. */
export function garder(n: Nuit, ancienne?: string): void {
  if (ancienne && ancienne !== n.coucher) retirer(ancienne);
  ecrireFiche(NUIT + n.coucher, n);
  refleter(n);
}

export function retirer(cle: string): void {
  oublier(cle);
  supprimerFiche(NUIT + cle);
}

/** La soirée à laquelle on est : avant midi, c'est encore celle de la veille. */
export const soir = (le = new Date()): Jour => (le.getHours() < 12 ? ajouterJours(jourDe(le.toISOString()), -1) : jourDe(le.toISOString()));
export const faits = (j: Jour): string[] => lireFiche<{ faits: string[] }>(`${P}soir:${j}`)?.faits ?? [];
export function cocher(j: Jour, geste: string): void {
  const deja = faits(j);
  ecrireFiche(`${P}soir:${j}`, { faits: deja.includes(geste) ? deja.filter((g) => g !== geste) : [...deja, geste] });
}
