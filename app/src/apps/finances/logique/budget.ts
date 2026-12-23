// « Tu peux dépenser », le reste des enveloppes et « Puis-je ? » : de l'arithmétique, rien de plus.
import { ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { DUREE, type Periode } from './paie.ts';
import type { Depense, Enveloppe, Paie, Reglages, Revenu, Virement } from './types.ts';

export interface Poche { id: string; nom: string; prevu: number; depense: number; reste: number }
export interface Bilan {
  prevu: number; depense: number; reste: number;
  joursRestants: number;
  /** Montant par jour calculé ce matin. */
  parJour: number;
  /** Ce qui reste pour aujourd'hui ; négatif si la journée est dépassée. */
  disponible: number;
  depenseDuJour: number;
  /** Le montant par jour de demain ; null le dernier jour. */
  demain: number | null;
  poches: Poche[];
  /** Dépensé chaque jour de la période (14 cases). */
  jours: number[];
}
export interface Extras { revenus?: Revenu[]; virements?: Virement[]; depart?: Reglages['depart'] }

const somme = (l: { cents: number }[]) => l.reduce((t, d) => t + d.cents, 0);

export const prevuPour = (e: Enveloppe, paie: Paie | undefined): number => (paie?.validee ? paie.enveloppes[e.id] ?? e.parPaie : e.parPaie);

export const depensesEntre = (depenses: Depense[], de: Jour, a: Jour): Depense[] => depenses.filter((d) => d.jour >= de && d.jour <= a);

/** Les montants de la paie par enveloppe ; dans la période entamée à l'installation, ce qu'il restait vraiment. */
function bases(enveloppes: Enveloppe[], paie: Paie | undefined, periode: Periode, depart: Reglages['depart']): number[] {
  const plan = enveloppes.map((e) => prevuPour(e, paie));
  if (paie?.validee || !depart || depart.paie !== periode.debut) return plan;
  const total = plan.reduce((t, c) => t + c, 0);
  const restants = DUREE - ecartJours(periode.debut, depart.jour);
  const vivre = depart.vivre ?? Math.floor((total * restants) / DUREE);
  if (!total) return plan;
  const parts = plan.map((c) => Math.floor((vivre * c) / total));
  parts[parts.length - 1] += vivre - parts.reduce((t, c) => t + c, 0);
  return parts;
}

export function bilan(enveloppes: Enveloppe[], paie: Paie | undefined, depenses: Depense[], periode: Periode, jour: Jour, extras: Extras = {}): Bilan {
  const de = depensesEntre(depenses, periode.debut, periode.fin);
  const revenus = (extras.revenus ?? []).filter((r) => r.jour >= periode.debut && r.jour <= periode.fin);
  const virements = (extras.virements ?? []).filter((v) => v.paie === periode.debut);
  const base = bases(enveloppes, paie, periode, extras.depart);
  const poches = enveloppes.map((e, i) => {
    const prevu = base[i] + somme(revenus.filter((r) => r.env === e.id))
      + somme(virements.filter((v) => v.vers === e.id)) - somme(virements.filter((v) => v.de === e.id));
    const depense = somme(de.filter((d) => d.env === e.id));
    return { id: e.id, nom: e.nom, prevu, depense, reste: prevu - depense };
  });
  const prevu = poches.reduce((t, p) => t + p.prevu, 0);
  const depense = somme(de);
  const joursRestants = Math.max(1, DUREE - Math.max(0, ecartJours(periode.debut, jour)));
  const depenseDuJour = somme(de.filter((d) => d.jour === jour));
  const parJour = Math.floor(Math.max(0, prevu - (depense - depenseDuJour)) / joursRestants);
  const demain = joursRestants > 1 ? Math.floor(Math.max(0, prevu - depense) / (joursRestants - 1)) : null;
  const jours = Array.from({ length: DUREE }, () => 0);
  for (const d of de) { const i = ecartJours(periode.debut, d.jour); if (i >= 0 && i < DUREE) jours[i] += d.cents; }
  return { prevu, depense, reste: prevu - depense, joursRestants, parJour, disponible: parJour - depenseDuJour, depenseDuJour, demain, poches, jours };
}

export interface Reponse {
  verdict: 'oui' | 'serre' | 'non';
  surEnveloppe: number; surAutres: number; manque: number;
  parJourAvant: number; parJourApres: number;
}

export function puisJe(cents: number, env: string | null, b: Bilan): Reponse {
  const poche = b.poches.find((p) => p.id === env);
  const total = Math.max(0, b.reste);
  const surEnveloppe = Math.min(cents, Math.max(0, poche?.reste ?? 0), total);
  const surAutres = Math.min(cents, total) - surEnveloppe;
  const manque = Math.max(0, cents - total);
  const verdict = manque > 0 ? 'non' : surAutres > 0 ? 'serre' : 'oui';
  return { verdict, surEnveloppe, surAutres, manque, parJourAvant: Math.floor(total / b.joursRestants), parJourApres: Math.floor(Math.max(0, total - cents) / b.joursRestants) };
}

/** Retard approximatif des objectifs si `manque` en était retiré. */
export const retardJours = (manque: number, objectifsParPaie: number): number | null =>
  manque > 0 && objectifsParPaie > 0 ? Math.ceil((manque * DUREE) / objectifsParPaie) : null;

export interface Raccourci { libelle: string; cents: number; env: string | null }

/** Les dépenses répétées (ou nommées) les plus fréquentes, à égalité la plus récente : un geste pour les noter. */
export function raccourcis(depenses: Depense[], nombre = 3): Raccourci[] {
  const par = new Map<string, Raccourci & { fois: number; ts: number }>();
  for (const d of depenses) {
    const cle = `${d.libelle ? d.libelle.toLowerCase() : d.env}|${d.cents}`;
    const x = par.get(cle) ?? { libelle: d.libelle, cents: d.cents, env: d.env, fois: 0, ts: 0 };
    x.fois++;
    if (d.ts >= x.ts) { x.ts = d.ts; x.env = d.env; x.libelle = d.libelle; }
    par.set(cle, x);
  }
  return [...par.values()].filter((x) => x.libelle || x.fois > 1).sort((a, b) => b.fois - a.fois || b.ts - a.ts).slice(0, nombre)
    .map(({ libelle, cents, env }) => ({ libelle, cents, env }));
}
