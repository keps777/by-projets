// La répartition d'une paie : donner, factures, objectifs, à vivre.
import type { Jour } from '@core/types.ts';
import { chargesDe, reserveAvant } from './factures.ts';
import { misDeCote, parPaieVoulu } from './objectifs.ts';
import { periodeDe } from './paie.ts';
import type { Enveloppe, Facture, Objectif, Paie, Reglages, Versement } from './types.ts';

export const dimeDe = (montant: number, pct: number): number => Math.round((montant * pct) / 100);

const total = (r: Record<string, number>) => Object.values(r).reduce((t, v) => t + v, 0);

export interface Parts { donner: number; objectifs: number; charges: number; vivre: number; reste: number }

export function parts(p: Paie): Parts {
  const donner = p.dime + p.offrande, objectifs = total(p.objectifs), vivre = total(p.enveloppes);
  return { donner, objectifs, charges: p.charges, vivre, reste: p.montant - donner - objectifs - p.charges - vivre };
}

export interface Plan {
  reglages: Reglages; enveloppes: Enveloppe[]; factures: Facture[];
  objectifs: Objectif[]; versements: Versement[]; paies: Map<Jour, Paie>;
}

/** La répartition proposée pour la paie du `jour`, avant confirmation. */
export function proposer(jour: Jour, plan: Plan, montant = plan.reglages.paie): Paie {
  const r = plan.reglages;
  const { fin } = periodeDe(r.ref, jour);
  const { charges, echu } = chargesDe(r.lisser !== false, plan.factures, reserveAvant(r, plan.factures, plan.paies, jour), jour, fin);
  return {
    jour, validee: false, montant,
    dime: dimeDe(montant, r.dimePct), offrande: r.offrande,
    // Les sommes déjà mises de côté par cette même paie ne comptent pas : on repropose le même montant.
    objectifs: Object.fromEntries(plan.objectifs.map((o) => {
      const avant = plan.versements.filter((v) => v.id !== idVersement(jour, o.id));
      return [o.id, parPaieVoulu(o, misDeCote(o, avant), r.ref, jour)];
    })),
    charges, echu,
    enveloppes: Object.fromEntries(plan.enveloppes.map((e) => [e.id, e.parPaie]))
  };
}

/** Si la paie ne suffit pas : réduit les objectifs en proportion, au dollar. */
export function reduireObjectifs(p: Paie): Paie {
  const { reste, objectifs } = parts(p);
  if (reste >= 0 || !objectifs) return p;
  const disponible = Math.max(0, objectifs + reste);
  return { ...p, objectifs: Object.fromEntries(Object.entries(p.objectifs).map(([id, c]) => [id, Math.floor((c * disponible) / objectifs / 100) * 100])) };
}

/** Ajoute le reste non réparti à un objectif ou à une enveloppe. */
export function placerReste(p: Paie, ou: 'objectifs' | 'enveloppes', id: string): Paie {
  const { reste } = parts(p);
  return reste > 0 ? { ...p, [ou]: { ...p[ou], [id]: (p[ou][id] ?? 0) + reste } } : p;
}

/** Identifiant stable : reconfirmer une paie remplace la somme mise de côté, sans la compter deux fois. */
export const idVersement = (jour: Jour, objectifId: string): string => `paie-${jour}-${objectifId}`;
