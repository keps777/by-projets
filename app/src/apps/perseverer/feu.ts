// Le feu (spec §35) : où asseoir chacun. Fonctions pures ; le dessin est dans composants/Feu.svelte.
import type { Etat } from './logique.ts';

export interface Siege { etat: Etat; x: number; y: number; r: number; nom: boolean }
export interface Plan { presents: Siege[]; loin: Siege[]; autresPresents: number; autresLoin: number }

export const CENTRE = { x: 180, y: 176 };
const MAX_PRESENTS = 14;
const MAX_LOIN = 3;
/** Places à l'écart : en bas à droite, en bas à gauche, puis en bas au milieu droit. */
export const PLACES_LOIN = [{ x: 356, y: 302 }, { x: 36, y: 302 }, { x: 292, y: 318 }];

/** Angles (degrés, sens horaire depuis la droite), centrés vers l'avant : le haut reste libre pour la flamme. */
export function angles(n: number): number[] {
  const ouverture = Math.min(284, (n - 1) * 72);
  return Array.from({ length: n }, (_, i) => 90 - ouverture / 2 + (n > 1 ? (i * ouverture) / (n - 1) : 0));
}

export function placer(etats: Etat[], choisi: string | null = null): Plan {
  // La personne choisie est toujours dessinée.
  const devant = (l: Etat[]) => [...l].sort((a, b) => Number(b.frere.id === choisi) - Number(a.frere.id === choisi));
  const la = devant(etats.filter((e) => !e.ecart).sort((a, b) => a.frere.ajoute.localeCompare(b.frere.ajoute) || a.frere.prenom.localeCompare(b.frere.prenom, 'fr')));
  const absents = devant(etats.filter((e) => e.ecart));
  const assis = la.slice(0, MAX_PRESENTS);
  const r = assis.length <= 6 ? 22 : assis.length <= 9 ? 19 : 15;
  const a = angles(assis.length);
  const presents = assis.map((etat, i) => {
    const t = (a[i] * Math.PI) / 180;
    return { etat, x: Math.round(CENTRE.x + 138 * Math.cos(t)), y: Math.round(CENTRE.y + 84 * Math.sin(t)), r, nom: assis.length <= 9 };
  }).sort((p, q) => p.y - q.y);
  const loin = absents.slice(0, MAX_LOIN).map((etat, i) => ({ etat, ...PLACES_LOIN[i], r: 21, nom: true }));
  return { presents, loin, autresPresents: la.length - presents.length, autresLoin: absents.length - loin.length };
}
