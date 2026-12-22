// L'année et les journées (spec §22), en fonctions pures.
import { ajouterJours, ecartJours } from '@core/dates.ts';
import type { Jour } from '@core/types.ts';
import { MOMENTS, type Ligne, type Moment, type Seance } from './modele.ts';

export interface Rayon { degres: number; longueur: number; ton: 'encre' | 'gris' | 'moyen' | 'rouge' | 'trait'; large: number }

/** Un rayon par jour de l'année : sa longueur dit le temps ; aujourd'hui en rouge, l'avenir en filet. */
export function rayons(parJour: ReadonlyMap<Jour, number>, auj: Jour): Rayon[] {
  const debut = `${auj.slice(0, 4)}-01-01`;
  const n = ecartJours(debut, `${auj.slice(0, 4)}-12-31`) + 1;
  return Array.from({ length: n }, (_, i) => {
    const jour = ajouterJours(debut, i);
    const min = (parJour.get(jour) ?? 0) / 60;
    const degres = -90 + ((i + 0.5) * 360) / n;
    if (jour === auj) return { degres, longueur: Math.max(12, Math.min(72, 12 + min)), ton: 'rouge', large: 3 };
    if (jour > auj) return { degres, longueur: 3, ton: 'trait', large: 1.6 };
    if (!min) return { degres, longueur: 2, ton: 'moyen', large: 1.6 };
    return { degres, longueur: Math.min(66, 8 + min), ton: min >= 30 ? 'encre' : min >= 12 ? 'gris' : 'moyen', large: 1.6 };
  });
}

/** Où poser les douze initiales des mois. */
export function mois(auj: Jour): { lettre: string; degres: number }[] {
  const annee = auj.slice(0, 4);
  const n = ecartJours(`${annee}-01-01`, `${annee}-12-31`) + 1;
  return [...'JFMAMJJASOND'].map((lettre, i) => ({ lettre, degres: -90 + ((ecartJours(`${annee}-01-01`, `${annee}-${String(i + 1).padStart(2, '0')}-01`) + 15) * 360) / n }));
}

/** Les moments les plus priés de l'année (séances enregistrées), le plus long d'abord ; `part` en pourcentage. */
export function parts(seances: readonly Seance[], annee: string): { moment: Moment; part: number }[] {
  const total = new Map<Moment, number>();
  for (const s of seances) if (s.jour.startsWith(annee)) for (const m of MOMENTS) if (s.moments[m]) total.set(m, (total.get(m) ?? 0) + s.moments[m]!);
  const tout = [...total.values()].reduce((a, b) => a + b, 0);
  return [...total].sort((a, b) => b[1] - a[1]).map(([moment, s]) => ({ moment, part: Math.round((s * 100) / tout) }));
}

export const graces = (psaumes: readonly { jour: Jour; lignes: Ligne[] }[], annee: string): number => psaumes.reduce((t, p) => (p.jour.startsWith(annee) ? t + p.lignes.length : t), 0);

/** Les arcs d'une journée sur un cadran de 24 h ; un temps très court reste visible. */
export function arcs(seances: readonly Seance[], jour: Jour): { de: number; a: number }[] {
  return seances.filter((s) => s.jour === jour && s.debut !== null && s.secondes > 0).map((s) => {
    const de = -90 + (s.debut! / 1440) * 360;
    return { de, a: de + Math.min(359, Math.max(5, (s.secondes / 86400) * 360)) };
  });
}

/** Des minutes tapées à la main, en secondes (24 h au plus). */
export const secondesDe = (minutes: string | number): number => Math.min(24 * 60, Math.max(0, Math.round(Number(String(minutes).replace(/\D/g, '')) || 0))) * 60;
