// Fonctions pures de « Retraites » (spec §39) : horaires, textes, classement des retraites.
import type { Jour } from '@core/types.ts';
import type { Bloc, Engagement, Retraite } from './modele.ts';

export const duree = (blocs: Bloc[]): number => blocs.reduce((s, b) => s + b.minutes, 0);

/** Début et fin de chaque bloc, en minutes depuis minuit du premier jour. */
export function horaires(heure: number, blocs: Bloc[]): { bloc: Bloc; debut: number; fin: number }[] {
  let t = heure;
  return blocs.map((bloc) => ({ bloc, debut: t, fin: (t += bloc.minutes) }));
}

/** « 9 h », « 14 h 05 » (l'heure du jour, même après minuit). */
export function heureTexte(minutes: number): string {
  const t = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const m = t % 60;
  return `${Math.floor(t / 60)} h${m ? ' ' + String(m).padStart(2, '0') : ''}`;
}

/** « 45 min », « 3 h », « 1 h 30 ». */
export function dureeTexte(minutes: number): string {
  const h = Math.floor(minutes / 60), m = Math.round(minutes % 60);
  return !h ? `${m} min` : m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}

/** « 12:05 », « 1:02:03 ». */
export function chronoTexte(secondes: number): string {
  const s = Math.max(0, Math.floor(secondes));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

const midi = (j: Jour) => new Date(`${j}T12:00:00Z`);
const format = (j: Jour, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-CA', { timeZone: 'UTC', ...o }).format(midi(j));
export const jourLong = (j: Jour): string => { const t = format(j, { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); };
export const jourCourt = (j: Jour): string => format(j, { day: 'numeric', month: 'short' });
export const jourAvecAnnee = (j: Jour): string => format(j, { day: 'numeric', month: 'long', year: 'numeric' });

/** « aujourd’hui », « demain », « dans 5 jours », « il y a 3 jours ». */
export function delai(jour: Jour, ref: Jour): string {
  const n = Math.round((midi(jour).getTime() - midi(ref).getTime()) / 86_400_000);
  if (n === 0) return 'aujourd’hui';
  if (n === 1) return 'demain';
  if (n === -1) return 'hier';
  return n > 0 ? `dans ${n} jours` : `il y a ${-n} jours`;
}

export type Etat = 'prevue' | 'cours' | 'close';
export const etatDe = (r: Retraite): Etat => (r.close ? 'close' : r.cours ? 'cours' : 'prevue');
export const titreDe = (r: Retraite): string => r.intention.trim() || 'Retraite';

const chrono = (a: Retraite, b: Retraite) => a.jour.localeCompare(b.jour) || a.heure - b.heure;

export const enCours = (liste: Retraite[]): Retraite | null => liste.find((r) => etatDe(r) === 'cours') ?? null;
/** Les retraites prévues d'aujourd'hui ou plus tard, la plus proche d'abord. */
export const aVenir = (liste: Retraite[], jour: Jour): Retraite[] => liste.filter((r) => etatDe(r) === 'prevue' && r.jour >= jour).sort(chrono);
/** Les retraites closes, et les prévues dont le jour est passé ; la plus récente d'abord. */
export const passees = (liste: Retraite[], jour: Jour): Retraite[] =>
  liste.filter((r) => etatDe(r) === 'close' || (etatDe(r) === 'prevue' && r.jour < jour)).sort((a, b) => chrono(b, a));

export const engagementsOuverts = (liste: Retraite[]): { retraite: Retraite; engagement: Engagement }[] =>
  [...liste].sort((a, b) => chrono(b, a)).flatMap((retraite) => retraite.engagements.filter((e) => !e.fait).map((engagement) => ({ retraite, engagement })));

/** Les jours où Luther Life a posé des blocs de retraite et pour lesquels rien n'est prévu ici. */
export const joursSansRetraite = (poses: Jour[], liste: Retraite[], jour: Jour): Jour[] =>
  [...new Set(poses)].filter((j) => j >= jour && !liste.some((r) => r.jour === j)).sort();
