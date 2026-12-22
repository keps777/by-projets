// Planification et lecture des jeûnes (fonctions pures, spec §26).
import type { Jour } from '@core/types.ts';
import { ajouterJours, ajouterMois, ecart } from './dates.ts';
import { DATES_MAX_SERIE, FORMES, JOURS_MAX_SUR_SEPT, type Forme, type Jeune, type Projet, type Rythme } from './modele.ts';

export interface Date_ { projet: Projet; jeune: Jeune; rang: number }

/** Les dates d'une série (8 au plus). */
export function serie(premier: Jour, rythme: Rythme, fois: number): Jour[] {
  const n = rythme === 'une' ? 1 : Math.min(DATES_MAX_SERIE, Math.max(2, Math.round(fois)));
  return Array.from({ length: n }, (_, i) => (rythme === 'mois' ? ajouterMois(premier, i) : ajouterJours(premier, i * 7)));
}

/** Pourquoi ces nouvelles dates dépassent les bornes, ou null. `prises` : les jours déjà prévus ou vécus. */
export function refus(prises: Jour[], nouvelles: Jour[], aujourdhui: Jour): string | null {
  if (nouvelles.some((j) => j < aujourdhui)) return 'Choisis aujourd’hui ou un jour à venir.';
  const tous = new Set(prises);
  for (const j of nouvelles) {
    if (tous.has(j)) return 'Un jeûne est déjà prévu ce jour-là. Un seul par jour.';
    tous.add(j);
  }
  for (const j of nouvelles) {
    // Toutes les fenêtres de 7 jours qui contiennent le nouveau jour.
    for (let d = -6; d <= 0; d++) {
      const debut = ajouterJours(j, d);
      let n = 0;
      for (let i = 0; i < 7; i++) if (tous.has(ajouterJours(debut, i))) n++;
      if (n > JOURS_MAX_SUR_SEPT) return `Pas plus de ${JOURS_MAX_SUR_SEPT} jours de jeûne sur 7. Laisse ton corps et ton cœur respirer.`;
    }
  }
  return null;
}

const MILIEU = ['Écouter', 'Confier', 'Discerner', 'Persévérer', 'Attendre', 'Espérer'];
/** Noms d'étapes proposés (modifiables) : demander d'abord, rendre grâce à la fin. */
export function etapes(n: number): string[] {
  return Array.from({ length: n }, (_, i) => (i === 0 ? 'Demander' : i === n - 1 ? 'Rendre grâce' : MILIEU[(i - 1) % MILIEU.length]));
}

export const trier = (jeunes: Jeune[]): Jeune[] => [...jeunes].sort((a, b) => a.jour.localeCompare(b.jour));

export const toutesDates = (projets: Projet[]): Date_[] =>
  projets.flatMap((projet) => trier(projet.jeunes).map((jeune, i) => ({ projet, jeune, rang: i + 1 }))).sort((a, b) => a.jeune.jour.localeCompare(b.jeune.jour));

export const duJour = (projets: Projet[], jour: Jour): Date_ | null => toutesDates(projets).find((d) => d.jeune.jour === jour) ?? null;

export const prochain = (projets: Projet[], apres: Jour): Date_ | null =>
  toutesDates(projets).find((d) => d.jeune.jour > apres && !d.jeune.rompu && !d.projet.exauce) ?? null;

export type Etat = 'vecu' | 'auj' | 'avenir' | 'passe';
export const etat = (j: Jeune, aujourdhui: Jour): Etat => (j.rompu ? 'vecu' : j.jour === aujourdhui ? 'auj' : j.jour > aujourdhui ? 'avenir' : 'passe');

export const vecus = (p: Projet): number => p.jeunes.filter((j) => j.rompu).length;

export interface Moment { minutes: number; nom: string }
/** Les moments de prière d'un jour : au début, à midi, à la fin. */
export function moments(forme: Forme): Moment[] {
  const { debut, fin } = FORMES[forme];
  if (forme === 'repas') return [{ minutes: debut, nom: 'prière de midi' }];
  return [{ minutes: debut, nom: 'prière du matin' }, { minutes: 12 * 60, nom: 'prière de midi' }, { minutes: fin, nom: 'prière pour rompre' }];
}

export const prochainMoment = (forme: Forme, minutes: number): Moment | null => moments(forme).find((m) => m.minutes > minutes) ?? null;

/** Part écoulée de la fenêtre, de 0 à 1. */
export const avancement = (forme: Forme, minutes: number): number =>
  Math.min(1, Math.max(0, (minutes - FORMES[forme].debut) / (FORMES[forme].fin - FORMES[forme].debut)));

/** Un moment est « prié » si une prière a été notée dans les deux heures autour. */
export const prie = (jeune: Jeune, m: Moment): boolean => jeune.prieres.some((p) => Math.abs(p - m.minutes) <= 120);

/** Les projets rangés : en cours (le plus proche d'abord), puis les exaucés (le plus récent d'abord). */
export function ranger(projets: Projet[], aujourdhui: Jour): { enCours: Projet[]; exauces: Projet[] } {
  const proche = (p: Projet) => trier(p.jeunes).find((j) => j.jour >= aujourdhui && !j.rompu)?.jour ?? '9999';
  return {
    enCours: projets.filter((p) => !p.exauce).sort((a, b) => proche(a).localeCompare(proche(b)) || b.creeLe.localeCompare(a.creeLe)),
    exauces: projets.filter((p) => p.exauce).sort((a, b) => b.exauce!.jour.localeCompare(a.exauce!.jour))
  };
}

/** Semaine de l'année, de 0 à 51. */
export const semaine = (j: Jour): number => Math.min(51, Math.floor(ecart(`${j.slice(0, 4)}-01-01`, j) / 7));
