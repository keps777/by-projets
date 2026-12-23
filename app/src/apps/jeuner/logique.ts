// Planification des jeûnes : bornes, séries, chemin (fonctions pures, spec §26).
import type { Jour } from '@core/types.ts';
import { ajouterJours, ajouterMois, ecart } from './dates.ts';
import { DATES_MAX_SERIE, estNourriture, FORMES, formeDe, JOURS_MAX_SUR_SEPT, type Forme, type Jeune, type Projet, type Rythme } from './modele.ts';

export interface Date_ { projet: Projet; jeune: Jeune; rang: number }

/** Les dates d'une série (8 au plus). */
export function serie(premier: Jour, rythme: Rythme, fois: number): Jour[] {
  const n = rythme === 'une' ? 1 : Math.min(DATES_MAX_SERIE, Math.max(2, Math.round(fois)));
  return Array.from({ length: n }, (_, i) => (rythme === 'mois' ? ajouterMois(premier, i) : ajouterJours(premier, i * 7)));
}

/** Les jours déjà pris : `occupes` (un jeûne prévu ou vécu) et `nourriture` (ceux qui comptent dans les 3 sur 7). */
export interface Pris { occupes: Jour[]; nourriture: Jour[] }

/** `memoire` : jours de nourriture vécus puis retirés ; `sauf` : jeûnes à ne pas compter (ceux qu'on déplace). */
export function pris(projets: Projet[], memoire: Jour[] = [], sauf: string[] = []): Pris {
  const restent = projets.flatMap((p) => p.jeunes.filter((j) => !sauf.includes(j.id)).map((j) => ({ jour: j.jour, repas: estNourriture(formeDe(p, j)) })));
  return { occupes: restent.map((x) => x.jour), nourriture: [...restent.filter((x) => x.repas).map((x) => x.jour), ...memoire] };
}

/** Pourquoi ces nouvelles dates dépassent les bornes, ou null. */
export function refus(deja: Pris, nouvelles: Jour[], aujourdhui: Jour, forme: Forme, minutes = 0): string | null {
  if (nouvelles.some((j) => j < aujourdhui)) return 'Choisis aujourd’hui ou un jour à venir.';
  if (nouvelles.includes(aujourdhui) && minutes >= FORMES[forme].fin) return 'Il est tard pour aujourd’hui : choisis un jour à venir.';
  const repas = estNourriture(forme);
  const occupes = new Set([...deja.occupes, ...(repas ? deja.nourriture : [])]);
  for (const j of nouvelles) {
    if (occupes.has(j)) return 'Un jeûne est déjà prévu ou vécu ce jour-là. Un seul par jour.';
    occupes.add(j);
  }
  if (!repas) return null;
  const tous = new Set([...deja.nourriture, ...nouvelles]);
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

/** Un même jeûne compte 8 jours au plus. */
export const plein = (p: Projet): string | null =>
  p.jeunes.length >= DATES_MAX_SERIE ? `${DATES_MAX_SERIE} jours au plus pour un même jeûne. Tu peux en commencer un nouveau plus tard.` : null;

/** Quand la forme change, les jours déjà vécus, passés ou commencés gardent l'ancienne. */
export function figer(jeunes: Jeune[], ancienne: Forme, aujourdhui: Jour, minutes: number): Jeune[] {
  return jeunes.map((j) => {
    const commence = !!j.rompu || j.jour < aujourdhui || (j.jour === aujourdhui && minutes >= FORMES[j.forme ?? ancienne].debut);
    return commence ? { ...j, forme: j.forme ?? ancienne } : { ...j, forme: undefined };
  });
}

/** Les jours qui suivront la nouvelle forme (ni vécus, ni commencés). */
export const aVenir = (p: Projet, aujourdhui: Jour, minutes: number): Jeune[] => figer(p.jeunes, p.forme, aujourdhui, minutes).filter((j) => !j.forme);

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
  toutesDates(projets).find((d) => d.jeune.jour > apres && !d.jeune.rompu) ?? null;

export type Etat = 'vecu' | 'auj' | 'avenir' | 'passe';
export const etat = (j: Jeune, aujourdhui: Jour): Etat => (j.rompu ? 'vecu' : j.jour === aujourdhui ? 'auj' : j.jour > aujourdhui ? 'avenir' : 'passe');

export const vecus = (p: Projet): number => p.jeunes.filter((j) => j.rompu).length;

/** Les jeûnes rangés : en cours (le plus proche d'abord), puis les exaucés (le plus récent d'abord). */
export function ranger(projets: Projet[], aujourdhui: Jour): { enCours: Projet[]; exauces: Projet[] } {
  const proche = (p: Projet) => trier(p.jeunes).find((j) => j.jour >= aujourdhui && !j.rompu)?.jour ?? '9999';
  return {
    enCours: projets.filter((p) => !p.exauce).sort((a, b) => proche(a).localeCompare(proche(b)) || b.creeLe.localeCompare(a.creeLe)),
    exauces: projets.filter((p) => p.exauce).sort((a, b) => b.exauce!.jour.localeCompare(a.exauce!.jour))
  };
}

/** Semaine de l'année, de 0 à 51. */
export const semaine = (j: Jour): number => Math.min(51, Math.floor(ecart(`${j.slice(0, 4)}-01-01`, j) / 7));
