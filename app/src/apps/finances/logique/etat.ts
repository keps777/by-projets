// Mon état (ce que j'ai moins ce que je dois) et le point sur une paie.
import { moisDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { depensesEntre } from './budget.ts';
import type { Periode } from './paie.ts';
import type { Depense, Dette, Don, Enveloppe, MoisCle, Paie, Solde, Versement } from './types.ts';
import { idVersement } from './repartition.ts';

export const totalDettes = (dettes: Dette[]): number => dettes.reduce((t, d) => t + d.cents, 0);
export const net = (courant: number, objectifs: number, dettes: Dette[]): number => courant + objectifs - totalDettes(dettes);
const netDe = (s: Solde) => net(s.courant, s.objectifs, s.dettes);

export interface MoisNet { mois: MoisCle; net: number }

/** Le dernier relevé de chacun des `nombre` derniers mois qui en ont un. */
export function historique(soldes: Solde[], nombre = 6): MoisNet[] {
  const par = new Map<MoisCle, Solde>();
  for (const s of [...soldes].sort((a, b) => a.jour.localeCompare(b.jour))) par.set(moisDe(s.jour), s);
  return [...par].slice(-nombre).map(([mois, s]) => ({ mois, net: netDe(s) }));
}

/** Écart avec le dernier relevé d'un mois précédent ; null s'il n'y en a pas. */
export function variationDuMois(soldes: Solde[], netActuel: number, jour: Jour): number | null {
  const avant = historique(soldes.filter((s) => moisDe(s.jour) < moisDe(jour)), 1)[0];
  return avant ? netActuel - avant.net : null;
}

export type Sorte = 'dime' | 'offrande' | 'objectifs' | 'enveloppe';
export interface Ligne { sorte: Sorte; id: string; nom: string; prevu: number; reel: number }

/** Prévu et réel d'une paie passée. */
export function lePoint(paie: Paie, periode: Periode, enveloppes: Enveloppe[], depenses: Depense[], dons: Don[], versements: Versement[]): Ligne[] {
  const de = depensesEntre(depenses, periode.debut, periode.fin);
  const donne = (type: 'dime' | 'offrande') => dons.filter((d) => d.type === type && d.paie === paie.jour).reduce((t, d) => t + d.cents, 0);
  const objectifs = Object.entries(paie.objectifs);
  const lignes: Ligne[] = [
    { sorte: 'dime', id: 'dime', nom: 'Dîme', prevu: paie.dime, reel: donne('dime') },
    { sorte: 'offrande', id: 'offrande', nom: 'Offrandes', prevu: paie.offrande, reel: donne('offrande') },
    {
      sorte: 'objectifs', id: 'objectifs', nom: 'Objectifs', prevu: objectifs.reduce((t, [, c]) => t + c, 0),
      reel: versements.filter((v) => objectifs.some(([o]) => v.id === idVersement(paie.jour, o))).reduce((t, v) => t + v.cents, 0)
    },
    ...enveloppes.map((e): Ligne => ({ sorte: 'enveloppe', id: e.id, nom: e.nom, prevu: paie.enveloppes[e.id] ?? e.parPaie, reel: de.filter((d) => d.env === e.id).reduce((t, d) => t + d.cents, 0) }))
  ];
  return lignes.filter((l) => l.prevu > 0 || l.reel > 0);
}

export function titreDuPoint(lignes: Ligne[]): string {
  const tenu = (s: Sorte) => lignes.filter((l) => l.sorte === s).every((l) => l.reel >= l.prevu);
  const donner = tenu('dime') && tenu('offrande'), epargner = tenu('objectifs');
  if (donner && epargner) return 'Donner et épargner : tenus.';
  if (donner) return 'Donner : tenu.';
  if (epargner) return 'Épargner : tenu.';
  return 'On reprend.';
}
