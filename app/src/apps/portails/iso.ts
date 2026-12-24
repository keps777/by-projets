// Petits volumes isométriques pour les images des portails (mêmes proportions que la maquette).
const C = Math.cos(Math.PI / 6);
export const iso = (ox: number, oy: number, x: number, y: number, z = 0): [number, number] => [ox + (x - y) * C, oy + (x + y) * 0.5 - z];
const chemin = (pts: [number, number][]) => `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`;

/** Les trois faces visibles d'un bloc posé en (x, y, z), de taille w × d × h. */
export function bloc(ox: number, oy: number, x: number, y: number, z: number, w: number, d: number, h: number) {
  const p = (a: number, b: number, c: number) => iso(ox, oy, x + a, y + b, z + c);
  return {
    gauche: chemin([p(0, d, 0), p(w, d, 0), p(w, d, h), p(0, d, h)]),
    droite: chemin([p(w, 0, 0), p(w, d, 0), p(w, d, h), p(w, 0, h)]),
    dessus: chemin([p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h)])
  };
}
/** Écrire à plat sur un dessus (le long des x). */
export const aPlat = ([tx, ty]: [number, number]): string => `matrix(${C} 0.5 ${-C} 0.5 ${tx} ${ty})`;
/** Écrire debout sur une face droite (le long des y, en montant vers le fond). */
export const debout = ([tx, ty]: [number, number]): string => `matrix(${C} -0.5 0 1 ${tx} ${ty})`;
export type Teinte = 'fort' | 'moyen' | 'doux' | 'rouge';
