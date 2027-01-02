// La prière en cours (gardée sur l'appareil : elle survit au rechargement) et les quelques états d'écran partagés.
import { nouvelId } from '@core/ids.ts';
import { routeur } from '../../routeur.svelte.ts';
import { maintenantLocal } from '../../data/temps.svelte.ts';
import { abandonnerChrono, arreterChrono, choixThemes, commencerChrono, ecrireProjet, ecrireSeance, etatChrono, jourPriere, noterTemps, projets, reglages, reprendreChrono, secondesChrono } from './magasin.svelte.ts';
import { avances } from './projets.ts';
import * as cours from './seance.ts';
import { dureesSans } from './themes.ts';
import type { Moment, Seance } from './modele.ts';
import type { Onglets } from './libre.ts';
import { preparerSon } from './son.ts';

export interface Priere extends cours.Cours {
  debut: number; amen: boolean; seul: boolean;
  entendu: string; obeir: string;
  mercis: string[]; portes: string[]; pardonne: boolean;
}

/** Le chrono libre en cours : les onglets, et ce qui s'est dit. */
export interface Libre extends Onglets {
  debut: number; amen: boolean;
  entendu: string; obeir: string;
  /** Clés des grâces écrites et identifiants des sujets portés pendant ce temps. */
  mercis: string[]; portes: string[];
  /** Points de bulletins cochés pendant ce temps : « bulletin:sujet ». */
  coches: string[];
  /** Minutes visées quand ce temps est une retraite. */
  retraite?: number;
}

const CLE = 'luther-life:priere:seance', CLE_LIBRE = 'luther-life:priere:libre';

function lireLibre(): Libre | null {
  try {
    const l = JSON.parse(localStorage.getItem(CLE_LIBRE) ?? 'null') as Libre | null;
    return l && typeof l.passe === 'object' && Array.isArray(l.coches) ? l : null;
  } catch { return null; }
}

function lire(): Priere | null {
  try {
    const p = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Priere | null;
    return p && Array.isArray(p.moments) && p.moments.length ? p : null;
  } catch { return null; }
}

class Ui {
  priere = $state<Priere | null>(lire());
  libre = $state<Libre | null>(lireLibre());
  /** La feuille d'enregistrement d'un chrono arrêté hors de la prière guidée. */
  fin = $state(false);
}
export const ui = new Ui();

export function garder(p: Priere | null): void {
  ui.priere = p;
  try { if (p) localStorage.setItem(CLE, JSON.stringify(p)); else localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
}
export const changer = (c: Partial<Priere>): void => { if (ui.priere) garder({ ...ui.priere, ...c }); };

export function garderLibre(l: Libre | null): void {
  ui.libre = l;
  try { if (l) localStorage.setItem(CLE_LIBRE, JSON.stringify(l)); else localStorage.removeItem(CLE_LIBRE); } catch { /* stockage indisponible */ }
}

/** Commence à prier (tout, ou un seul moment). Un temps arrêté et jamais enregistré passe d'abord ; une prière en cours reprend. */
export function prier(seul: Moment | null = null): void {
  preparerSon();
  if (ui.priere) { routeur.aller('/priere/seance'); return; }
  if (ui.libre && etatChrono() !== 'repos') { routeur.aller('/priere/chrono'); return; }
  if (etatChrono() === 'arret') { ui.fin = true; return; }
  commencerChrono();
  garder({ ...cours.creerCours(dureesSans(reglages().durees, choixThemes().retires), seul, Date.now()), debut: Math.floor(maintenantLocal().minutes), amen: false, seul: !!seul, entendu: '', obeir: '', mercis: [], portes: [], pardonne: false });
  routeur.aller('/priere/seance');
}

export const passerA = (pas: number, plafond?: number): void => { if (ui.priere) garder({ ...ui.priere, ...cours.aller(ui.priere, pas, Date.now(), plafond) }); };

export function pauser(): void {
  if (!ui.priere) return;
  arreterChrono();
  garder({ ...ui.priere, ...cours.figer(ui.priere, Date.now()) });
}

export function relancer(): void {
  if (!ui.priere) return;
  preparerSon();
  if (etatChrono() === 'repos') commencerChrono(); else reprendreChrono();
  garder({ ...ui.priere, ...cours.relancer(ui.priere, Date.now()), amen: false });
}

/** « Amen » : le temps s'arrête, on passe au bilan. */
export function amen(): void {
  if (!ui.priere) return;
  pauser();
  changer({ amen: true });
}

/** Ferme sans finir : en pause, à reprendre. Une prière à peine commencée est oubliée. */
export function fermer(): void {
  const p = ui.priere;
  if (p && secondesChrono() < 5 && !p.mercis.length && !p.portes.length) { abandonnerChrono(); garder(null); }
  else pauser();
  routeur.aller('/priere');
}

/** Note un temps terminé : la fiche, et les projets qu'il fait avancer. */
export function terminer(s: Omit<Seance, 'id'>): void {
  ecrireSeance({ id: nouvelId(), ...s });
  for (const p of avances(projets(), Object.keys(s.moments) as Moment[], s.jour)) ecrireProjet(p);
}

/** Enregistre la prière guidée (`secondes` : la durée retenue). Faux si le temps n'a pas pu être noté. */
export function enregistrer(secondes: number): boolean {
  const p = ui.priere;
  if (!p) return false;
  const jour = jourPriere();
  const chrono = etatChrono() !== 'repos';
  const saisie = chrono && secondes > 0 ? noterTemps(jour, secondes) : undefined;
  if (saisie === null) return false;
  terminer({ saisie, jour, debut: p.debut, secondes, moments: cours.secondesParMoment(p, Date.now()), mercis: p.mercis.length, demandes: p.portes.length, entendu: p.entendu.trim(), obeir: p.obeir.trim() });
  abandonnerChrono();
  garder(null);
  return true;
}

export function abandonner(): void { abandonnerChrono(); garder(null); routeur.aller('/priere'); }

const format = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const court = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const jourEnLettres = (j: string): string => majuscule(format.format(new Date(`${j}T12:00:00Z`)));
export const jourCourt = (j: string): string => court.format(new Date(`${j}T12:00:00Z`));
export const heure = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
