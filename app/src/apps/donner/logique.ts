// Calculs purs de « Donner » : la semaine, le fil d'une personne, le jardin de l'année.
import { ajouterJours, lundiDe } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import type { Geste, Projet, TypeGeste } from './modele.ts';

const parJour = (a: Geste, b: Geste) => a.jour.localeCompare(b.jour) || a.id.localeCompare(b.id);

/** Gestes prévus : cette semaine (retards compris) puis les suivants. */
export function aPreparer(gestes: Geste[], auj: Jour): { semaine: Geste[]; plusTard: Geste[] } {
  const dimanche = ajouterJours(lundiDe(auj), 6);
  const prevus = gestes.filter((g) => !g.fait).sort(parJour);
  return { semaine: prevus.filter((g) => g.jour <= dimanche), plusTard: prevus.filter((g) => g.jour > dimanche) };
}

/** Les personnes à bénir, sans doublon, dans l'ordre des gestes. */
export const aBenir = (semaine: Geste[]): string[] => [...new Set(semaine.flatMap((g) => (g.pour ? [g.pour] : [])))];

export function titreGeste(g: Pick<Geste, 'quoi' | 'precision'>, prenom: string | null): string {
  const p = prenom ?? 'quelqu’un';
  if (g.precision.trim()) return `${g.precision.trim()} · ${p}`;
  const titres: Record<TypeGeste, string> = {
    repas: `Inviter ${p}`, cadeau: `Un cadeau pour ${p}`, argent: `Une aide pour ${p}`,
    temps: `Du temps avec ${p}`, service: `Rendre service à ${p}`, mot: `Écrire à ${p}`
  };
  return titres[g.quoi];
}

/** Le fil d'une personne : les derniers gestes faits, puis les prochains prévus. */
export function filDe(gestes: Geste[], pour: string): { passes: Geste[]; avenir: Geste[] } {
  const siens = gestes.filter((g) => g.pour === pour).sort(parJour);
  return { passes: siens.filter((g) => g.fait).slice(-3), avenir: siens.filter((g) => !g.fait).slice(0, 2) };
}

/** Les gestes faits de l'année, mois par mois (12 listes). */
export function jardin(gestes: Geste[], annee: string): Geste[][] {
  const mois: Geste[][] = Array.from({ length: 12 }, () => []);
  for (const g of [...gestes].sort(parJour)) if (g.fait && g.jour.startsWith(annee)) mois[Number(g.jour.slice(5, 7)) - 1].push(g);
  return mois;
}

export function bilan(mois: Geste[][]): { gestes: number; personnes: number; cents: number } {
  const tous = mois.flat();
  return { gestes: tous.length, personnes: new Set(tous.flatMap((g) => (g.pour ? [g.pour] : []))).size, cents: tous.reduce((s, g) => s + (g.cents ?? 0), 0) };
}

export const annees = (gestes: Geste[], auj: Jour): string[] => [...new Set([auj.slice(0, 4), ...gestes.filter((g) => g.fait).map((g) => g.jour.slice(0, 4))])].sort();

/** Avancement d'un projet : le compteur, sinon les étapes. */
export function avancement(p: Projet): { fait: number; total: number } {
  if (p.compteur) return { fait: p.compteur.fait, total: p.compteur.total };
  return { fait: p.etapes.filter((e) => e.fait).length, total: p.etapes.length };
}

export const borner = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, Math.round(n) || min));
