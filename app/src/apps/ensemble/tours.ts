// La prière à plusieurs en fonctions pures (spec §40) : les tours, et le temps qui ne compte pas les pauses.
import type { Jour } from '@core/types.ts';

/** Ce qu'on porte pendant un tour. */
export interface Element { cle: string; titre: string; point: string; sujet?: string; projet?: string }
export interface Tour extends Element { qui: string }

export interface Direct {
  id: string; jour: Jour; /** Minutes depuis minuit. */ debut: number;
  tours: Tour[]; i: number; /** Le tour le plus loin atteint. */ vu: number;
  /** Identifiants et prénoms des présents. */
  avec: string[]; noms: string[];
  tourMin: number;
  /** Temps compté avant la dernière pause, puis l'instant de la reprise (null en pause), en millisecondes. */
  accumule: number; depuis: number | null;
  /** Temps compté au début du tour en cours. */
  debutTour: number;
}

export const TOI = 'Toi', TOUS = 'Ensemble';
export const LIBRE: Element = { cle: 'libre', titre: 'Ce qui est sur vos cœurs', point: 'Priez comme cela vient' };
/** Moins que cela, rien n'est noté. */
export const MINIMUM = 30;

export function construireTours(elements: readonly Element[], noms: readonly string[]): Tour[] {
  const meneurs = noms.length ? [TOI, ...noms, TOUS] : [TOUS];
  return (elements.length ? elements : [LIBRE]).map((e, i) => ({ ...e, qui: meneurs[i % meneurs.length] }));
}

export const annonce = (qui: string) => (qui === TOI ? 'À toi' : qui === TOUS ? 'Ensemble' : `${qui} prie`);

export function creer(o: Pick<Direct, 'id' | 'jour' | 'debut' | 'avec' | 'noms' | 'tourMin'> & { elements: readonly Element[] }, maintenant: number): Direct {
  const { elements, ...reste } = o;
  return { ...reste, tours: construireTours(elements, o.noms), i: 0, vu: 0, accumule: 0, depuis: maintenant, debutTour: 0 };
}

export const ecoule = (d: Direct, maintenant: number) => d.accumule + (d.depuis === null ? 0 : Math.max(0, maintenant - d.depuis));
export const secondes = (d: Direct, maintenant: number) => Math.round(ecoule(d, maintenant) / 1000);
export const pauser = (d: Direct, maintenant: number): Direct => ({ ...d, accumule: ecoule(d, maintenant), depuis: null });
export const reprendre = (d: Direct, maintenant: number): Direct => (d.depuis === null ? { ...d, depuis: maintenant } : d);

export function allerAuTour(d: Direct, i: number, maintenant: number): Direct {
  const n = Math.min(d.tours.length - 1, Math.max(0, i));
  return n === d.i ? d : { ...d, i: n, vu: Math.max(d.vu, n), debutTour: ecoule(d, maintenant) };
}

/** Secondes restantes du tour (négatives une fois dépassé) ; sans minuteur, le temps passé sur le tour. */
export function resteTour(d: Direct, maintenant: number): number {
  const passe = Math.floor((ecoule(d, maintenant) - d.debutTour) / 1000);
  return d.tourMin ? d.tourMin * 60 - passe : passe;
}

const deux = (n: number) => String(n).padStart(2, '0');
/** « 3:42 », « +0:12 » au-delà du temps, « 1:02:03 ». */
export function minuteur(s: number): string {
  const a = Math.abs(s), h = Math.floor(a / 3600), m = Math.floor((a % 3600) / 60);
  return `${s < 0 ? '+' : ''}${h ? `${h}:${deux(m)}` : m}:${deux(a % 60)}`;
}

/** Les sujets et les projets des tours atteints. */
export function atteints(d: Direct): { sujets: string[]; projets: string[] } {
  const vus = d.tours.slice(0, d.vu + 1);
  return { sujets: vus.flatMap((t) => (t.sujet ? [t.sujet] : [])), projets: vus.flatMap((t) => (t.projet ? [t.projet] : [])) };
}
