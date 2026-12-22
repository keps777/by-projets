// Les échéances des factures.
import { ajouterJours, joursDuMois, moisDe, moisSuivant } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { DUREE } from './paie.ts';
import type { Facture } from './types.ts';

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
