// Ce qui arrive : paies, factures, dons, et le solde prévu si l'on suit sa répartition.
import { ajouterJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { clePayee, echeances } from './factures.ts';
import { dimancheSuivant, paiesEntre } from './paie.ts';
import { dimeDe } from './repartition.ts';
import type { Don, Facture, Paie, Reglages } from './types.ts';

export type TypeEvenement = 'paie' | 'facture' | 'dime' | 'offrande';
export interface Evenement {
  jour: Jour; type: TypeEvenement; nom: string;
  /** Positif : une entrée ; négatif : une sortie. */
  cents: number;
  /** Déjà payée ou donnée. */
  fait: boolean;
  factureId?: string;
}

/** Sans paie connue, il n'y a que les factures. */
export function evenements(reglages: Reglages | null, paies: Map<Jour, Paie>, factures: Facture[], payees: Set<string>, dons: Don[], de: Jour, a: Jour): Evenement[] {
  const l: Evenement[] = echeances(factures, de, a).map(({ facture, jour }) => ({ jour, type: 'facture', nom: facture.nom, cents: -facture.cents, fait: payees.has(clePayee(facture.id, jour)), factureId: facture.id }));
  if (!reglages) return l.sort((x, y) => x.jour.localeCompare(y.jour));
  // Le don suit la paie : on regarde aussi la paie qui précède la fenêtre.
  for (const jour of paiesEntre(reglages.ref, ajouterJours(de, -6), a)) {
    const p = paies.get(jour);
    const montant = p?.validee ? p.montant : reglages.paie;
    if (jour >= de) l.push({ jour, type: 'paie', nom: 'Paie', cents: montant, fait: false });
    const dimanche = dimancheSuivant(jour);
    if (dimanche < de || dimanche > a) continue;
    const parts: [TypeEvenement & ('dime' | 'offrande'), string, number][] = [
      ['dime', 'Dîme', p?.validee ? p.dime : dimeDe(montant, reglages.dimePct)],
      ['offrande', 'Offrandes', p?.validee ? p.offrande : reglages.offrande]
    ];
    for (const [type, nom, cents] of parts) if (cents > 0) l.push({ jour: dimanche, type, nom, cents: -cents, fait: dons.some((d) => d.type === type && d.paie === jour) });
  }
  return l.sort((x, y) => x.jour.localeCompare(y.jour));
}

export interface Point { jour: Jour; cents: number }

/**
 * Solde prévu jour par jour après `aujourdhui`, en partant du solde courant saisi.
 * `sortie(jour)` : ce qui sort ce jour-là en plus des événements (à vivre, objectifs).
 */
export function projection(courant: number, l: Evenement[], aujourdhui: Jour, fin: Jour, sortie: (j: Jour) => number): { points: Point[]; plusBas: Point } {
  const points: Point[] = [{ jour: aujourdhui, cents: courant }];
  let solde = courant;
  for (let j = ajouterJours(aujourdhui, 1); j <= fin; j = ajouterJours(j, 1)) {
    solde += l.filter((e) => e.jour === j && !e.fait).reduce((t, e) => t + e.cents, 0) - sortie(j);
    points.push({ jour: j, cents: solde });
  }
  return { points, plusBas: points.reduce((m, p) => (p.cents < m.cents ? p : m)) };
}
