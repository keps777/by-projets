// « Aujourd'hui » (spec §51) : les points, l'ordre et la répartition du temps. Fonctions pures.
import type { Regle } from '@core/recurrence.ts';

export interface Cran { id: string; nom: string; points: number }
export const PRIORITES: Cran[] = [{ id: 'basse', nom: 'Basse', points: 1 }, { id: 'moyenne', nom: 'Moyenne', points: 3 }, { id: 'haute', nom: 'Haute', points: 5 }, { id: 'critique', nom: 'Critique', points: 8 }];
export const DIFFICULTES: Cran[] = [{ id: 'facile', nom: 'Facile', points: 1 }, { id: 'moyenne', nom: 'Moyenne', points: 3 }, { id: 'difficile', nom: 'Difficile', points: 5 }, { id: 'tres', nom: 'Très difficile', points: 8 }];
export const DEFAUT = 'moyenne';
export const pointsDe = (crans: Cran[], id: string | undefined): number => (crans.find((c) => c.id === id) ?? crans.find((c) => c.id === DEFAUT)!).points;

/** Moins la tâche revient, plus elle vaut. */
export function frequence(r: Pick<Regle, 'frequence' | 'jours'>): { points: number; nom: string } {
  if (r.frequence === 'une_fois') return { points: 8, nom: 'Une seule fois' };
  if (r.frequence === 'mensuel') return { points: 7, nom: 'Chaque mois' };
  const n = r.frequence === 'quotidien' ? 7 : new Set(r.jours ?? []).size || 1;
  if (n >= 7) return { points: 1, nom: 'Chaque jour' };
  return { points: n >= 4 ? 2 : n >= 2 ? 3 : 5, nom: `${n} fois par semaine` };
}

/** Le bonus de l'heure : il monte à l'approche (minutes depuis minuit). */
export function bonusHeure(maintenant: number, debut: number, fin: number): { points: number; quand: string } {
  if (maintenant >= fin) return { points: 4, quand: 'heure passée' };
  if (maintenant >= debut) return { points: 6, quand: 'c’est l’heure' };
  const dans = debut - maintenant;
  if (dans <= 15) return { points: 5, quand: `dans ${dans} min` };
  if (dans <= 60) return { points: 3, quand: `dans ${dans} min` };
  if (dans <= 180) return { points: 1, quand: `dans ${dureeDite(dans * 60)}` };
  return { points: 0, quand: '' };
}

export interface Decompte { priorite: number; difficulte: number; frequence: number; heure: number; base: number; total: number }

export function decompte(choix: { priorite?: string; difficulte?: string }, regle: Pick<Regle, 'frequence' | 'jours'>, bonus: number): Decompte {
  const p = pointsDe(PRIORITES, choix.priorite), d = pointsDe(DIFFICULTES, choix.difficulte), f = frequence(regle).points;
  return { priorite: p, difficulte: d, frequence: f, heure: bonus, base: p + d + f, total: p + d + f + bonus };
}

/** À faire d'abord, du plus de points au moins (puis l'heure) ; les faites ensuite, dans l'ordre du jour. */
export function classer<T extends { fait: boolean; points: Decompte; debut: number; titre: string }>(l: T[]): T[] {
  return [...l].sort((a, b) => Number(a.fait) - Number(b.fait) || (a.fait ? 0 : b.points.total - a.points.total) || a.debut - b.debut || a.titre.localeCompare(b.titre));
}

// ------------------------------------------------------------------ d'où vient le temps

export interface Source { code: string; nom: string; href: string }
export const SOURCES: Source[] = [
  { code: 'DDEWG', nom: 'RDQD', href: '/rdqd' },
  { code: 'PA', nom: 'Prier', href: '/priere' },
  { code: 'BR', nom: 'Bible', href: '/ma-bible' },
  { code: 'CL', nom: 'Dévorer', href: '/lire' },
  { code: 'PWO', nom: 'Ensemble', href: '/ensemble' },
  { code: 'EVANG', nom: 'Évangélisation', href: '/winning' }
];

/** La source devinée d'après le titre (volontairement prudente : « Travail et prière » n'est pas un temps de prière). */
export function codeDevine(titre: string): string | null {
  const t = titre.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
  if (/\bbible\b/.test(t)) return 'BR';
  if (/\brdqd\b|^meditation\b/.test(t)) return 'DDEWG';
  if (/\bprier avec\b|\bpriere (avec|a plusieurs)\b/.test(t)) return 'PWO';
  if (/^(priere|prier|pa)\b|\bde priere\b/.test(t)) return 'PA';
  if (/^precher\b|\bevangel/.test(t)) return 'EVANG';
  if (/litterature|^lecture\b|^lire\b/.test(t)) return 'CL';
  return null;
}

/**
 * Partage le temps d'une source entre ses activités, dans l'ordre reçu : chacune jusqu'à son prévu, le surplus à la dernière servie.
 * `direct` : le temps qu'elle a déjà par elle-même. Rend les secondes ajoutées à chacune.
 */
export function repartir(l: { id: string; source: string | null; prevu: number; direct: number }[], reserve: Map<string, number>): Map<string, number> {
  const reste = new Map(reserve), donne = new Map<string, number>(), derniere = new Map<string, string>();
  for (const a of l) {
    if (!a.source) continue;
    const n = Math.min(reste.get(a.source) ?? 0, Math.max(0, a.prevu - a.direct));
    if (n <= 0) continue;
    donne.set(a.id, n);
    derniere.set(a.source, a.id);
    reste.set(a.source, reste.get(a.source)! - n);
  }
  for (const [source, n] of reste) {
    const id = derniere.get(source) ?? [...l].reverse().find((a) => a.source === source)?.id;
    if (id && n > 0) donne.set(id, (donne.get(id) ?? 0) + n);
  }
  return donne;
}

/** « 45 min », « 2 h », « 1 h 05 ». */
export function dureeDite(secondes: number): string {
  const m = Math.floor(secondes / 60);
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m / 60} h`;
}

export const heureDite = (min: number): string => `${Math.floor(min / 60) % 24}:${String(min % 60).padStart(2, '0')}`;
