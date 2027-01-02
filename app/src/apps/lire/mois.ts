// La journée et le mois de l'accueil de « Dévorer », en fonctions pures (spec §23).
import { ajouterJours, dernierDuMois, lundiDe, premierDuMois } from '@core/dates.ts';
import { formatMontantCourt, nombre } from '@core/units.ts';
import type { Jour, Mois, PeriodeCible, TypeMetrique } from '@core/types.ts';
import { dureeCourte, joursEcoules, type Niveau } from '../commun/accueil/mois.ts';
import { duree, pagesDeLaSeance, type Seance } from './logique.ts';

/** Ce qui est lu : des secondes et des pages. */
export interface Lu { temps: number; pages: number }
export type Mesure = keyof Lu;
export const RIEN: Lu = { temps: 0, pages: 0 };

/** Le temps et les pages de chaque jour lu ; le chrono en cours compte pour son jour. */
export function luParJour(seances: Seance[], chrono: { jour: Jour; secondes: number } | null = null): Map<Jour, Lu> {
  const par = new Map<Jour, Lu>();
  const ajouter = (jour: Jour, temps: number, pages: number) => {
    const x = par.get(jour) ?? RIEN;
    if (temps > 0 || pages > 0) par.set(jour, { temps: x.temps + temps, pages: x.pages + pages });
  };
  for (const s of seances) ajouter(s.jour, s.temps, pagesDeLaSeance(s));
  if (chrono) ajouter(chrono.jour, chrono.secondes, 0);
  return par;
}

export function totalLu(parJour: ReadonlyMap<Jour, Lu>, de: Jour, a: Jour): Lu {
  let temps = 0, pages = 0;
  for (const [j, x] of parJour) if (j >= de && j <= a) { temps += x.temps; pages += x.pages; }
  return { temps, pages };
}

/** La semaine depuis lundi. */
export const semaine = (parJour: ReadonlyMap<Jour, Lu>, auj: Jour): Lu => totalLu(parJour, lundiDe(auj), ajouterJours(lundiDe(auj), 6));

export const tempsDit = (secondes: number): string => (secondes > 0 ? duree(secondes) : '0 min');
export const pagesDites = (n: number): string => `${n} ${n > 1 ? 'pages' : 'page'}`;
export const mesureDite = (v: number, m: Mesure): string => (m === 'temps' ? tempsDit(v) : pagesDites(v));
/** « 20 min · 12 pages » ; vide si rien. */
export const luDit = (lu: Lu): string => [lu.temps ? duree(lu.temps) : '', lu.pages ? pagesDites(lu.pages) : ''].filter(Boolean).join(' · ');

/** Une quantité d'un sous-projet Luther Life, dite comme on la lit. */
export function quantite(v: number, o: { type: TypeMetrique | null; unite: string; mesure: Mesure | null }): string {
  if (o.mesure) return mesureDite(Math.round(v), o.mesure);
  if (o.type === 'fois') return `${nombre(v)}×`;
  if (o.type === 'oui_non') return `${nombre(v)} ${v > 1 ? 'jours' : 'jour'}`;
  if (o.type === 'montant') return formatMontantCourt(v);
  return `${nombre(v)} ${o.unite}`.trim();
}

/** Un objectif Luther Life qui peut donner l'objectif du jour. */
export interface SourceBut { mesure: Mesure | null; cible: number | null; periode: PeriodeCible; debut: Jour; fin: Jour | null; href: string }
export interface But { mesure: Mesure; cible: number; href: string }

/** La règle du lecteur d'abord ; sinon le plus grand objectif « par jour » actif, en temps puis en pages. */
export function butDuJour(minutes: number, objectifs: readonly SourceBut[], jour: Jour): But | null {
  if (minutes > 0) return { mesure: 'temps', cible: minutes * 60, href: '/lire/regle' };
  for (const mesure of ['temps', 'pages'] as const) {
    const [o] = objectifs.filter((x) => x.mesure === mesure && x.periode === 'jour' && !!x.cible && x.debut <= jour && (!x.fin || jour <= x.fin))
      .sort((a, b) => (b.cible ?? 0) - (a.cible ?? 0));
    if (o?.cible) return { mesure, cible: o.cible, href: o.href };
  }
  return null;
}

export function bilanMois(parJour: ReadonlyMap<Jour, Lu>, mois: Mois, auj: Jour): Lu & { jours: number; sur: number } {
  const lus = [...parJour.keys()].filter((j) => j.startsWith(mois) && j <= auj);
  return { ...totalLu(parJour, premierDuMois(mois), dernierDuMois(mois) < auj ? dernierDuMois(mois) : auj), jours: lus.length, sur: joursEcoules(mois, auj) };
}

/** La mesure montrée au calendrier : celle de l'objectif, sinon le temps, sinon les pages. */
export const mesurePrincipale = (but: But | null, bilan: Lu): Mesure => but?.mesure ?? (bilan.temps || !bilan.pages ? 'temps' : 'pages');

export interface CaseLue { niveau: Niveau; /** Part de l'objectif (0 à 1), null sans objectif. */ part: number | null; texte: string }

export function caseJour(lu: Lu, but: But | null, principale: Mesure): CaseLue {
  const court = (m: Mesure) => (m === 'temps' ? dureeCourte(lu.temps) : lu.pages ? `${lu.pages}p` : '');
  const texte = court(principale) || court(principale === 'temps' ? 'pages' : 'temps');
  const quelqueChose = lu.temps > 0 || lu.pages > 0;
  if (!but) return { texte, part: null, niveau: quelqueChose ? 'plein' : 'vide' };
  const fait = lu[but.mesure];
  return { texte, part: Math.min(1, fait / but.cible), niveau: fait >= but.cible ? 'plein' : quelqueChose ? 'partiel' : 'vide' };
}
