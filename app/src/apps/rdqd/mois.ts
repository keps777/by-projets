// L'accueil de RDQD (spec §21) : la journée, les projets du jour, le mois. Fonctions pures.
// Les objectifs de temps venus de Luther Life se calculent comme ceux de Prière (`../priere/mois.ts`).
import { ajouterJours, dernierDuMois, jourSemaine, lundiDe, maxJour, moisDe, premierDuMois } from '@core/dates.ts';
import type { Jour, Mois } from '@core/types.ts';
import { joursEcoules, pourcent, type Niveau } from '../commun/accueil/mois.ts';
import { titreRefs, type Rencontre } from './modele.ts';
import { avancee, type Projet } from './suite.ts';

/**
 * Le temps avec Dieu, jour par jour : celui noté au point du rapport, ou celui des pages du jour s'il est plus grand
 * (une page collée n'est pas toujours comptée). La rencontre en cours s'y ajoute.
 */
export function tempsDesJours(rapport: ReadonlyMap<Jour, number>, rencontres: Rencontre[], cours: { jour: Jour; secondes: number } | null = null): Map<Jour, number> {
  const pages = new Map<Jour, number>();
  for (const r of rencontres) pages.set(r.jour, (pages.get(r.jour) ?? 0) + r.secondes);
  const t = new Map(rapport);
  for (const [j, s] of pages) if (s > (t.get(j) ?? 0)) t.set(j, s);
  if (cours && cours.secondes > 0) t.set(cours.jour, (t.get(cours.jour) ?? 0) + cours.secondes);
  return t;
}

/** Les jours avec Dieu : une page au cahier, ou du temps. */
export const joursAvecDieu = (rencontres: Rencontre[], temps: ReadonlyMap<Jour, number>): Set<Jour> =>
  new Set([...rencontres.map((r) => r.jour), ...[...temps].filter(([, s]) => s > 0).map(([j]) => j)]);

export const secondesDeLaSemaine = (temps: ReadonlyMap<Jour, number>, auj: Jour): number =>
  [...temps].reduce((t, [j, s]) => (j >= lundiDe(auj) && j <= auj ? t + s : t), 0);

/** La case d'un jour au calendrier. `but` : l'objectif du jour et ce qu'il a compté ce jour-là. */
export function niveauDuJour(secondes: number, faite: boolean, but: { cible: number; fait: number } | null): { niveau: Niveau; part: number | null } {
  if (!but) return { niveau: faite || secondes > 0 ? 'plein' : 'vide', part: null };
  const niveau = but.fait >= but.cible ? 'plein' : faite || secondes > 0 ? 'partiel' : 'vide';
  return { niveau, part: Math.min(1, but.fait / but.cible) };
}

export function bilanMois(temps: ReadonlyMap<Jour, number>, faits: ReadonlySet<Jour>, mois: Mois, auj: Jour): { secondes: number; jours: number; sur: number } {
  const duMois = (j: Jour) => j.startsWith(mois) && j <= auj;
  return {
    secondes: [...temps].reduce((t, [j, s]) => (duMois(j) ? t + s : t), 0),
    jours: [...faits].filter(duMois).length,
    sur: joursEcoules(mois, auj)
  };
}

/** Jours de semaine (lundi à vendredi) de `de` à `a`, bornes comprises. */
export function joursDeSemaine(de: Jour, a: Jour): number {
  let n = 0;
  for (let j = de; j <= a; j = ajouterJours(j, 1)) if (jourSemaine(j) < 5) n++;
  return n;
}

/** Les rencontres qui comptent pour un projet : lancées pour lui, ou (livre) qui ont écrit sur ce livre. */
export const rencontresDe = (p: Projet, rencontres: Rencontre[]): Rencontre[] =>
  rencontres.filter((r) => r.jour >= p.cree && (r.projet === p.id || (p.genre === 'livre' && r.blocs.some((b) => b.l === p.livre))));

/** Ce qui restait à faire d'un projet avec les rencontres données (chapitres à partir de la position, ou rencontres). */
function restait(p: Projet, rencontres: Rencontre[], auj: Jour): number {
  const a = avancee(p, rencontres, auj);
  if (p.genre === 'theme') return Math.max(0, a.total - a.faits);
  return a.position ? a.total - a.position.c + 1 : 0;
}

export interface JourProjet { fait: boolean; refs: string; faits: number; total: number }

/** Un projet aujourd'hui ; null s'il n'a rien à y faire (terminé avant, ou en pause sans rencontre du jour). */
export function projetDuJour(p: Projet, rencontres: Rencontre[], auj: Jour): JourProjet | null {
  const miennes = rencontresDe(p, rencontres).filter((r) => r.jour === auj);
  if (p.cree > auj || (p.suspendu && !miennes.length)) return null;
  if (!miennes.length && !restait(p, rencontres.filter((r) => r.jour < auj), auj)) return null;
  const blocs = miennes.flatMap((r) => r.blocs).filter((b) => p.genre === 'theme' || b.l === p.livre);
  const a = avancee(p, rencontres, auj);
  return { fait: miennes.length > 0, refs: titreRefs(blocs), faits: a.faits, total: a.total };
}

export interface CompletionProjet { fait: number; /** null : pas de prévision pour ce mois. */ cible: number | null; pct: number | null; pause: boolean }

/** La complétude d'un projet sur un mois ; null s'il n'est pas de ce mois. */
export function completionProjet(p: Projet, rencontres: Rencontre[], mois: Mois, auj: Jour): CompletionProjet | null {
  const debut = premierDuMois(mois), fin = dernierDuMois(mois);
  if (p.cree > fin) return null;
  const avant = rencontres.filter((r) => r.jour < debut);
  const reste = restait(p, avant, debut);
  if (!reste) return null;
  const jusque = rencontres.filter((r) => r.jour <= fin);
  let fait: number;
  if (p.genre === 'theme') fait = jusque.filter((r) => r.projet === p.id && r.jour >= debut).length;
  else {
    const deja = avancee(p, avant, debut).chapitres;
    fait = [...avancee(p, jusque, fin).chapitres].filter((c) => !deja.has(c)).length;
  }
  const pause = p.suspendu && mois === moisDe(auj);
  if (pause && !fait) return null;
  const prevu = Math.min(reste, joursDeSemaine(maxJour(debut, p.cree), fin) * (p.genre === 'theme' ? 1 : p.rythme));
  const cible = pause || !prevu ? null : prevu;
  return { fait, cible, pct: cible ? pourcent(fait, cible) : null, pause };
}
