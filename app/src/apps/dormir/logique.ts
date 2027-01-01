// Les nuits et l'heure du coucher (spec §50). Pur : les heures sont des minutes depuis minuit, les instants des textes ISO.
import type { Jour } from '@core/types.ts';

export interface Reglages { lever: number; duree: number; routine: string[] }
export interface Nuit { coucher: string; lever: string; qualite?: 1 | 2 | 3 }

export const DEFAUT: Reglages = { lever: 5 * 60, duree: 7 * 60, routine: ['Préparer demain', 'Poser le téléphone loin du lit', 'Remettre la journée à Dieu'] };
export const DUREE_MIN = 4 * 60;
export const DUREE_MAX = 10 * 60;
export const RECOMMANDEE = 7 * 60;
export const TOLERANCE = 15;
/** Bornes d'une nuit crédible, en minutes. */
export const COURTE = 20;
export const LONGUE = 18 * 60;

const tour = (m: number) => ((m % 1440) + 1440) % 1440;
export const coucherVise = (r: Reglages): number => tour(r.lever - r.duree);
/** Écart signé entre deux heures, au plus court autour du cadran : positif si `a` vient après `b`. */
export const ecart = (a: number, b: number): number => tour(a - b + 720) - 720;

export const minutes = (n: Nuit): number => Math.round((Date.parse(n.lever) - Date.parse(n.coucher)) / 60_000);

const deux = (n: number) => String(n).padStart(2, '0');
export const heure = (m: number): string => `${deux(Math.floor(tour(m) / 60))}:${deux(tour(m) % 60)}`;
export const lireHeure = (texte: string): number => { const [h, m] = texte.split(':').map(Number); return h * 60 + m; };
export function duree(m: number): string {
  const h = Math.floor(m / 60), r = Math.round(m % 60);
  return h ? `${h} h${r ? ` ${deux(r)}` : ''}` : `${r} min`;
}

/** Heure et jour sur l'appareil. */
export const heureDe = (iso: string): number => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes(); };
export const jourDe = (iso: string): Jour => { const d = new Date(iso); return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}` as Jour; };

/** La nuit saisie à la main : le jour du lever et deux heures ; le coucher est la veille s'il est « après » le lever. */
export function composer(jour: Jour, coucher: string, lever: string): Nuit | null {
  if (!jour || !coucher || !lever) return null;
  const fin = new Date(`${jour}T${lever}:00`), debut = new Date(`${jour}T${coucher}:00`);
  if (debut >= fin) debut.setDate(debut.getDate() - 1);
  const n = { coucher: debut.toISOString(), lever: fin.toISOString() };
  const m = minutes(n);
  return m >= COURTE && m <= LONGUE ? n : null;
}

/** Où en est la soirée : minutes avant l'heure du coucher, ou de retard (jusqu'à 6 h après). */
export function soiree(maintenant: number, vise: number): { retard: boolean; dans: number } {
  const avant = tour(vise - maintenant);
  return 1440 - avant <= 6 * 60 && avant !== 0 ? { retard: true, dans: 1440 - avant } : { retard: false, dans: avant };
}

export interface Journee { jour: Jour; nuits: Nuit[]; /** Le plus long sommeil : il donne les heures. */ principale: Nuit; duree: number }

/** Les nuits rangées par jour du lever, la plus récente d'abord. */
export function journees(nuits: Nuit[]): Journee[] {
  const par = new Map<Jour, Nuit[]>();
  for (const n of nuits) { const j = jourDe(n.lever); par.set(j, [...(par.get(j) ?? []), n]); }
  return [...par].sort(([a], [b]) => (a < b ? 1 : -1)).map(([jour, ns]) => ({
    jour, nuits: ns, principale: ns.reduce((a, b) => (minutes(b) > minutes(a) ? b : a)), duree: ns.reduce((t, n) => t + minutes(n), 0)
  }));
}

export const tenue = (j: Journee, r: Reglages): boolean => ecart(heureDe(j.principale.coucher), coucherVise(r)) <= TOLERANCE && j.duree >= r.duree - TOLERANCE;

export interface Moyennes { nuits: number; duree: number; coucher: number; lever: number; /** Écart moyen des heures de coucher à leur moyenne, en minutes. */ regularite: number; tenues: number }

export function moyennes(js: Journee[], r: Reglages): Moyennes | null {
  if (!js.length) return null;
  const moyenne = (v: number[]) => v.reduce((t, x) => t + x, 0) / v.length;
  const autour = (v: number[], ref: number) => tour(Math.round(ref + moyenne(v.map((x) => ecart(x, ref)))));
  const couchers = js.map((j) => heureDe(j.principale.coucher));
  const coucher = autour(couchers, coucherVise(r));
  return {
    nuits: js.length, duree: Math.round(moyenne(js.map((j) => j.duree))), coucher,
    lever: autour(js.map((j) => heureDe(j.principale.lever)), r.lever),
    regularite: Math.round(moyenne(couchers.map((x) => Math.abs(ecart(x, coucher))))),
    tenues: js.filter((j) => tenue(j, r)).length
  };
}
