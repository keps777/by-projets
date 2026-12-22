// « Tu peux dépenser », le reste des enveloppes et « Puis-je ? » : de l'arithmétique, rien de plus.
import { ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { DUREE, type Periode } from './paie.ts';
import type { Depense, Enveloppe, Paie } from './types.ts';

export interface Poche { id: string; nom: string; prevu: number; depense: number; reste: number }
export interface Bilan {
  prevu: number; depense: number; reste: number;
  joursRestants: number;
  /** Montant par jour calculé ce matin. */
  parJour: number;
  /** Ce qui reste pour aujourd'hui ; négatif si la journée est dépassée. */
  disponible: number;
  depenseDuJour: number;
  poches: Poche[];
  /** Dépensé chaque jour de la période (14 cases). */
  jours: number[];
}

const somme = (l: Depense[]) => l.reduce((t, d) => t + d.cents, 0);

export const prevuPour = (e: Enveloppe, paie: Paie | undefined): number => (paie?.validee ? paie.enveloppes[e.id] ?? e.parPaie : e.parPaie);

export const depensesEntre = (depenses: Depense[], de: Jour, a: Jour): Depense[] => depenses.filter((d) => d.jour >= de && d.jour <= a);

export function bilan(enveloppes: Enveloppe[], paie: Paie | undefined, depenses: Depense[], periode: Periode, jour: Jour): Bilan {
  const de = depensesEntre(depenses, periode.debut, periode.fin);
  const poches = enveloppes.map((e) => {
    const prevu = prevuPour(e, paie);
    const depense = somme(de.filter((d) => d.env === e.id));
    return { id: e.id, nom: e.nom, prevu, depense, reste: prevu - depense };
  });
  const prevu = poches.reduce((t, p) => t + p.prevu, 0);
  const depense = somme(de);
  const joursRestants = Math.max(1, DUREE - Math.max(0, ecartJours(periode.debut, jour)));
  const depenseDuJour = somme(de.filter((d) => d.jour === jour));
  const parJour = Math.floor(Math.max(0, prevu - somme(de.filter((d) => d.jour < jour))) / joursRestants);
  const jours = Array.from({ length: DUREE }, () => 0);
  for (const d of de) { const i = ecartJours(periode.debut, d.jour); if (i >= 0 && i < DUREE) jours[i] += d.cents; }
  return { prevu, depense, reste: prevu - depense, joursRestants, parJour, disponible: parJour - depenseDuJour, depenseDuJour, poches, jours };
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

/** Les dépenses les plus répétées (à égalité : la plus récente), pour les noter en un geste. */
export function raccourcis(depenses: Depense[], nombre = 3): Raccourci[] {
  const par = new Map<string, Raccourci & { fois: number; ts: number }>();
  for (const d of depenses) {
    if (!d.libelle) continue;
    const cle = `${d.libelle.toLowerCase()}|${d.cents}`;
    const x = par.get(cle) ?? { libelle: d.libelle, cents: d.cents, env: d.env, fois: 0, ts: 0 };
    x.fois++;
    if (d.ts >= x.ts) { x.ts = d.ts; x.env = d.env; x.libelle = d.libelle; }
    par.set(cle, x);
  }
  return [...par.values()].sort((a, b) => b.fois - a.fois || b.ts - a.ts).slice(0, nombre).map(({ libelle, cents, env }) => ({ libelle, cents, env }));
}
