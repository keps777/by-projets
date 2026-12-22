// Coordonnées des dessins : l'arc de la journée, le sentier d'un projet, la ronde de l'année (fonctions pures).

export interface Point { x: number; y: number }
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Point d'un demi-cercle allant de la gauche (t = 0) à la droite (t = 1). */
export const surArc = (t: number, cx: number, cy: number, r: number): Point =>
  ({ x: r1(cx - r * Math.cos(Math.PI * t)), y: r1(cy - r * Math.sin(Math.PI * t)) });

export const arc = (de: number, a: number, cx: number, cy: number, r: number): string => {
  const d = surArc(de, cx, cy, r), f = surArc(a, cx, cy, r);
  return `M${d.x} ${d.y}A${r} ${r} 0 0 1 ${f.x} ${f.y}`;
};

/** Point à l'angle `deg` (0 = midi d'un cadran, sens horaire). */
export const surCercle = (deg: number, c: number, r: number): Point => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: r1(c + r * Math.cos(a)), y: r1(c + r * Math.sin(a)) };
};

/** Le sentier d'un projet : les étapes montent en lacets vers le soleil (196, 68). */
export function sentier(n: number): { hauteur: number; noeuds: Point[]; trace: string } {
  const ecart = 80, haut = 132;
  const hauteur = haut + Math.max(n - 1, 2) * ecart + 40;
  const noeuds = Array.from({ length: n }, (_, i) => ({
    x: n > 2 && i === n - 1 ? 196 : i % 2 === 0 ? 98 : 290,
    y: hauteur - 26 - i * ecart
  }));
  const points = [...noeuds, { x: 196, y: 68 }];
  const trace = points.slice(1).reduce((d, p, i) => {
    const q = points[i], h = q.y - p.y;
    return `${d}C${q.x} ${r1(q.y - h * 0.4)} ${p.x} ${r1(p.y + h * 0.6)} ${p.x} ${p.y}`;
  }, `M${points[0].x} ${points[0].y}`);
  return { hauteur, noeuds, trace };
}
