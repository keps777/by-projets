// La répartition d'une paie : donner, objectifs, charges, à vivre.
import type { Jour } from '@core/types.ts';
import { echeances, totalEcheances } from './factures.ts';
import { parPaieVoulu, misDeCote } from './objectifs.ts';
import { periodeDe } from './paie.ts';
import type { Enveloppe, Facture, Objectif, Paie, Reglages, Versement } from './types.ts';

export const dimeDe = (montant: number, pct: number): number => Math.round((montant * pct) / 100);

const total = (r: Record<string, number>) => Object.values(r).reduce((t, v) => t + v, 0);

export interface Parts { donner: number; objectifs: number; charges: number; vivre: number; reste: number }

export function parts(p: Paie): Parts {
  const donner = p.dime + p.offrande, objectifs = total(p.objectifs), vivre = total(p.enveloppes);
  return { donner, objectifs, charges: p.charges, vivre, reste: p.montant - donner - objectifs - p.charges - vivre };
}

/** La répartition proposée pour la paie du `jour`, avant validation. */
export function proposer(jour: Jour, reglages: Reglages, enveloppes: Enveloppe[], factures: Facture[], objectifs: Objectif[], versements: Versement[], montant = reglages.paie): Paie {
  const { fin } = periodeDe(reglages.ref, jour);
  return {
    jour, validee: false, montant,
    dime: dimeDe(montant, reglages.dimePct), offrande: reglages.offrande,
    // Les sommes déjà mises de côté par cette même paie ne comptent pas : on repropose le même montant.
    objectifs: Object.fromEntries(objectifs.map((o) => {
      const avant = versements.filter((v) => v.id !== idVersement(jour, o.id));
      return [o.id, parPaieVoulu(o, misDeCote(o, avant), reglages.ref, jour)];
    })),
    charges: totalEcheances(echeances(factures, jour, fin)),
    enveloppes: Object.fromEntries(enveloppes.map((e) => [e.id, e.parPaie]))
  };
}

/** Identifiant stable : revalider une paie remplace la somme mise de côté, sans la compter deux fois. */
export const idVersement = (jour: Jour, objectifId: string): string => `paie-${jour}-${objectifId}`;
