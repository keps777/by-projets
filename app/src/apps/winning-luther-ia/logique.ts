// Calculs purs de « Winning - Luther IA » (spec §42) : dates, rythme de la semaine, personnes.
import { ETAPES, type Avec, type Coche, type Etape, type Geste, type Personne, type Reglages, type Semaine } from './modele.ts';

const UN_JOUR = 86_400_000;
const midi = (jour: string) => Date.parse(`${jour}T12:00:00Z`);
export const plusJours = (jour: string, n: number) => new Date(midi(jour) + n * UN_JOUR).toISOString().slice(0, 10);
export const ecartJours = (de: string, a: string) => Math.round((midi(a) - midi(de)) / UN_JOUR);
export const lundi = (jour: string) => plusJours(jour, -((new Date(midi(jour)).getUTCDay() + 6) % 7));

const fr = (jour: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-CA', { ...o, timeZone: 'UTC' }).format(midi(jour));
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const dateCourte = (jour: string) => fr(jour, { day: 'numeric', month: 'short' });
export const dateLongue = (jour: string) => majuscule(fr(jour, { weekday: 'long', day: 'numeric', month: 'long' }));
export const nomMois = (mois: string) => majuscule(fr(`${mois}-01`, { month: 'long', year: 'numeric' }));
/** « 17:00 » → « 17 h », « 17:30 » → « 17 h 30 ». */
export const heureLisible = (h: string) => { const [a, b] = h.split(':'); return `${Number(a)} h${b && b !== '00' ? ' ' + b : ''}`; };
export function nomDuJour(jour: string, auj: string): string {
  const n = ecartJours(auj, jour);
  if (n === 0) return 'Aujourd’hui';
  if (n === 1) return 'Demain';
  if (n === -1) return 'Hier';
  return n > 1 && n < 7 ? majuscule(fr(jour, { weekday: 'long' })) : dateCourte(jour);
}

/* ——— Le rythme de la semaine ——— */
export interface Ligne { geste: Geste; nom: string; aide: string; cible: number; fait: number }
const NOMS: Record<Geste, [string, string]> = {
  video: ['Vidéos', 'TikTok et Instagram'], linkedin: ['LinkedIn', 'Une publication'],
  tournoi: ['Tournoi IA', 'En direct'], mentorat: ['Mentorat', 'La rencontre de la semaine']
};
export const compte = (s: Semaine, g: Geste) => s[g]?.length ?? 0;
/** Les gestes à tenir ; le mentorat ne paraît que pendant une vague. */
export function rythme(s: Semaine, r: Reglages, vague: boolean): Ligne[] {
  const cibles: [Geste, number][] = [['video', r.video], ['linkedin', r.linkedin], ['tournoi', r.tournoi], ['mentorat', vague ? 1 : 0]];
  return cibles.filter(([g, c]) => c > 0 || compte(s, g) > 0).map(([geste, cible]) => ({ geste, cible, fait: compte(s, geste), nom: NOMS[geste][0], aide: NOMS[geste][1] }));
}
export const faits = (l: Ligne[]) => l.reduce((n, x) => n + Math.min(x.fait, x.cible), 0);
export const attendus = (l: Ligne[]) => l.reduce((n, x) => n + x.cible, 0);
export const tenue = (l: Ligne[]) => attendus(l) > 0 && faits(l) === attendus(l);

/** Toucher le n-ième rond : coche jusqu'à n, ou décoche à partir de n s'il l'était déjà. */
export function cocher(s: Semaine, g: Geste, rang: number, jour: string): Semaine {
  const l = s[g] ?? [];
  const suite: Coche[] = rang < l.length ? l.slice(0, rang) : [...l, ...Array.from({ length: rang + 1 - l.length }, () => ({ jour }))];
  return { ...s, [g]: suite };
}
/** Un tournoi tenu coche la semaine : il reprend une coche faite à la main, sinon il en ajoute une. */
export function lier(s: Semaine, g: Geste, rv: string, jour: string): Semaine {
  const l = [...(s[g] ?? [])];
  if (l.some((c) => c.rv === rv)) return s;
  const libre = l.findIndex((c) => !c.rv);
  if (libre >= 0) l[libre] = { ...l[libre], rv }; else l.push({ jour, rv });
  return { ...s, [g]: l };
}
export const delier = (s: Semaine, g: Geste, rv: string): Semaine => ({ ...s, [g]: (s[g] ?? []).filter((c) => c.rv !== rv) });

/* ——— Les personnes ——— */
export const rangEtape = (e: Etape) => ETAPES.findIndex((x) => x.cle === e);
export const nomEtape = (e: Etape) => ETAPES[rangEtape(e)]?.nom ?? e;
export const atteint = (p: Personne, e: Etape) => rangEtape(p.etape) >= rangEtape(e);
export const initiale = (prenom: string) => (prenom.trim()[0] ?? '?').toLocaleUpperCase('fr');

/** Les pas datés d'abord (le plus proche en tête), puis les autres par prénom. */
export function parEcheance<T extends Avec<Personne>>(l: T[]): T[] {
  const cle = (p: Personne) => (p.suite?.jour ? `0${p.suite.jour}` : '1') + p.prenom.toLocaleLowerCase('fr');
  return [...l].sort((a, b) => cle(a.v).localeCompare(cle(b.v)));
}
/** Les pas dus dans les sept jours (un pas dépassé reste dû). */
export const aVoir = <T extends Avec<Personne>>(l: T[], auj: string): T[] => parEcheance(l).filter((p) => !!p.v.suite?.jour && ecartJours(auj, p.v.suite.jour) < 7);
/** Ceux pour qui on a prié il y a le plus longtemps (jamais d'abord), hors ceux d'aujourd'hui. */
export function aPrier<T extends Avec<Personne>>(l: T[], auj: string, n = 3): T[] {
  return l.filter((p) => p.v.prie !== auj).sort((a, b) => (a.v.prie ?? '').localeCompare(b.v.prie ?? '') || a.v.prenom.localeCompare(b.v.prenom, 'fr')).slice(0, n);
}
export function dernierePriere(p: Personne, auj: string): string {
  if (!p.prie) return 'Pas encore prié';
  const n = ecartJours(p.prie, auj);
  return n <= 0 ? 'Prié aujourd’hui' : n === 1 ? 'Prié hier' : `Prié le ${dateCourte(p.prie)}`;
}
