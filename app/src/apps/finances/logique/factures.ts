// Les échéances des factures, et la part que chaque paie met de côté (lissage).
import { ajouterJours, joursDuMois, moisDe, moisSuivant } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { DUREE } from './paie.ts';
import type { Facture, Paie, Reglages } from './types.ts';

export interface Echeance { facture: Facture; jour: Jour }

export function joursDe(f: Facture, de: Jour, a: Jour): Jour[] {
  const jours: Jour[] = [];
  const garder = (j: Jour) => { if (j >= de && j >= f.debut && j <= a) jours.push(j); };
  if (f.rythme === 'fois') garder(f.debut);
  else if (f.rythme === 'paie') for (let j = f.debut; j <= a; j = ajouterJours(j, DUREE)) garder(j);
  else {
    const rang = Number(f.debut.slice(8, 10));
    const debut = f.debut > de ? f.debut : de;
    for (let m = moisDe(debut); m <= moisDe(a); m = moisSuivant(m)) {
      if (f.rythme === 'an' && m.slice(5) !== f.debut.slice(5, 7)) continue;
      garder(`${m}-${String(Math.min(rang, joursDuMois(m))).padStart(2, '0')}`);
    }
  }
  return jours;
}

export const echeances = (factures: Facture[], de: Jour, a: Jour): Echeance[] =>
  factures.flatMap((facture) => joursDe(facture, de, a).map((jour) => ({ facture, jour }))).sort((x, y) => x.jour.localeCompare(y.jour) || x.facture.nom.localeCompare(y.facture.nom));

export const totalEcheances = (l: Echeance[]): number => l.reduce((t, e) => t + e.facture.cents, 0);

export const clePayee = (factureId: string, jour: Jour): string => `${factureId}:${jour}`;

/** La part régulière d'une paie : mensuelle × 12 ÷ 26, annuelle ÷ 26, à chaque paie en entier. */
export function partReguliere(f: Facture): number {
  if (f.rythme === 'mois') return Math.round((f.cents * 12) / 26);
  if (f.rythme === 'an') return Math.round(f.cents / 26);
  return f.rythme === 'paie' ? f.cents : 0;
}

export interface Charges {
  /** Ce que la paie met pour les factures. */
  charges: number;
  /** Les factures qui tombent dans la période. */
  echu: number;
  /** La part régulière (lissage) ; égale à `echu` sans lissage. */
  part: number;
}

export function chargesDe(lisser: boolean, factures: Facture[], reserve: number, de: Jour, a: Jour): Charges {
  const dues = echeances(factures, de, a);
  const echu = totalEcheances(dues);
  if (!lisser) return { charges: echu, echu, part: echu };
  // Une facture qui commence dans plus d'un mois ne compte pas encore ; une facture unique compte sur sa paie.
  const proche = ajouterJours(a, 31);
  const part = factures.filter((f) => f.debut <= proche).reduce((t, f) => t + partReguliere(f), 0) + totalEcheances(dues.filter((e) => e.facture.rythme === 'fois'));
  // Jamais moins que ce qu'il faut pour payer les factures de la période.
  return { charges: Math.max(part, echu - reserve), echu, part };
}

/** La réserve des factures avant la paie du `jour` : le départ, plus ce que les paies confirmées ont gardé. */
export function reserveAvant(r: Reglages, factures: Facture[], paies: Map<Jour, Paie>, jour: Jour): number {
  let reserve = r.reserve ?? 0;
  // La période entamée à l'installation se paie sur la réserve de départ.
  if (r.depart && jour > r.depart.paie) reserve = Math.max(0, reserve - totalEcheances(echeances(factures, r.depart.jour, ajouterJours(r.depart.paie, DUREE - 1))));
  for (const p of [...paies.values()].sort((x, y) => x.jour.localeCompare(y.jour))) {
    if (p.validee && p.jour < jour) reserve = Math.max(0, reserve + p.charges - (p.echu ?? p.charges));
  }
  return reserve;
}
