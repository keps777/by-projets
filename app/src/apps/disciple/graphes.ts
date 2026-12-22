// Géométrie pure des dessins : anneau des moments, frise des projets, calendrier, multiplication (spec §32).
import { ajouterJours, dernierDuMois, ecartJours, jourSemaine, moisSuivant, premierDuMois } from '@core/dates.ts';
import type { Jour, Mois } from '@core/types.ts';
import { generation } from './lignee.ts';
import type { Disciple, Projet } from './modele.ts';

export const MOMENTS = [
  { nom: 'Écouter', part: 10, suite: 'Passer à la lecture' },
  { nom: 'Lire', part: 20, suite: 'Passer à la prière' },
  { nom: 'Prier', part: 10, suite: 'Passer à l’engagement' },
  { nom: 'S’engager', part: 5, suite: 'Choisir son prochain pas' }
] as const;
const PARTS = MOMENTS.reduce((s, m) => s + m.part, 0);
/** Durée de chaque moment, en secondes, pour une rencontre de `minutes`. */
export const durees = (minutes: number): number[] => MOMENTS.map((m) => Math.round((minutes * 60 * m.part) / PARTS));

export const point = (cx: number, cy: number, r: number, degres: number): [number, number] => {
  const a = ((degres - 90) * Math.PI) / 180;
  return [Math.round((cx + r * Math.cos(a)) * 100) / 100, Math.round((cy + r * Math.sin(a)) * 100) / 100];
};
/** Arc dans le sens des aiguilles, 0° en haut. */
export function arc(cx: number, cy: number, r: number, de: number, a: number): string {
  if (a <= de) return '';
  const fin = Math.min(a, de + 359.9);
  const [x1, y1] = point(cx, cy, r, de);
  const [x2, y2] = point(cx, cy, r, fin);
  return `M${x1} ${y1}A${r} ${r} 0 ${fin - de > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

/** Les `n` mois à partir de celui d'aujourd'hui. */
export function moisDeLaFrise(auj: Jour, n = 5): Mois[] {
  const mois = [auj.slice(0, 7)];
  while (mois.length < n) mois.push(moisSuivant(mois[mois.length - 1]));
  return mois;
}
/** Abscisse d'un jour sur une frise de `largeur`, à colonnes d'un mois égales ; bornée à la frise. */
export function abscisse(mois: Mois[], j: Jour, largeur: number): number {
  const col = largeur / mois.length;
  const m = j.slice(0, 7);
  if (m < mois[0]) return 0;
  const i = mois.indexOf(m);
  if (i < 0) return largeur;
  const jours = ecartJours(premierDuMois(m), dernierDuMois(m)) + 1;
  return Math.round((i + (Number(j.slice(8)) - 0.5) / jours) * col * 10) / 10;
}
export const avancement = (p: Projet, auj: Jour): number => (p.total ? Math.min(1, p.faites / p.total) : p.fin < auj ? 1 : 0);

/** Le calendrier d'un mois : des semaines du lundi au dimanche, les cases hors mois valent null. */
export function semaines(mois: Mois): (Jour | null)[][] {
  const debut = premierDuMois(mois), fin = dernierDuMois(mois);
  const cases: (Jour | null)[] = Array.from({ length: jourSemaine(debut) }, () => null);
  for (let j = debut; j <= fin; j = ajouterJours(j, 1)) cases.push(j);
  while (cases.length % 7) cases.push(null);
  return Array.from({ length: cases.length / 7 }, (_, i) => cases.slice(i * 7, i * 7 + 7));
}

/** Personnes accompagnées à la fin de chaque mois de l'année (null : mois pas encore venu). */
export function multiplication(ds: Disciple[], auj: Jour): ({ miens: number; leurs: number } | null)[] {
  const annee = auj.slice(0, 4);
  const miens = new Set(ds.filter((d) => generation(ds, d.id) === 1).map((d) => d.id));
  return Array.from({ length: 12 }, (_, i) => {
    const m = `${annee}-${String(i + 1).padStart(2, '0')}`;
    if (m > auj.slice(0, 7)) return null;
    const la = ds.filter((d) => d.depuis.slice(0, 7) <= m);
    const n = la.filter((d) => miens.has(d.id)).length;
    return { miens: n, leurs: la.length - n };
  });
}
