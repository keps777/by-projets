// Positions des dessins de Winning (cahier en orbite, graines semées, carte des lieux) : calculs purs.

/** Places autour du cercle (cadre 372 × 372), dans l'ordre : huit au plus. */
export function orbite(n: number): { x: number; y: number }[] {
  const places = [[-70, 119], [4, 148], [-124, 130], [68, 100], [-32, 100], [-165, 104], [130, 133], [30, 134]];
  return places.slice(0, Math.min(n, places.length)).map(([deg, r]) => ({
    x: Math.round(186 + r * Math.cos((deg * Math.PI) / 180)),
    y: Math.round(186 + r * Math.sin((deg * Math.PI) / 180))
  }));
}

/** Graines en spirale (cadre 392 × 348), la plus ancienne au centre ; le pas se resserre quand il y en a beaucoup. */
export function spirale(n: number): { x: number; y: number; r: number }[] {
  const pas = Math.min(16.2, 152 / Math.sqrt(Math.max(1, n)));
  const r = Math.max(2, Math.min(7, pas * 0.43));
  return Array.from({ length: n }, (_, i) => {
    const d = pas * Math.sqrt(i + 0.6), a = i * 2.39996;
    return { x: Math.round((196 + d * Math.cos(a)) * 10) / 10, y: Math.round((174 + d * Math.sin(a)) * 10) / 10, r: Math.round(r * 10) / 10 };
  });
}

/** Les trois quartiers de la carte : étiquette et centre du semis. */
export const QUARTIERS = [
  { x: 72, y: 89, cx: 70, cy: 152 }, { x: 214, y: 89, cx: 208, cy: 44 }, { x: 322, y: 251, cx: 332, cy: 188 }
];

/** Points d'un quartier : un par conversation, dans un rayon de 55 (douze de plus en plus loin, trente au plus). */
export function semis(q: number, n: number): { x: number; y: number }[] {
  const { cx, cy } = QUARTIERS[q];
  return Array.from({ length: Math.min(n, 30) }, (_, i) => {
    const d = 20 + 7 * Math.sqrt(i), a = i * 2.39996 + q;
    return { x: Math.round(cx + d * Math.cos(a)), y: Math.round(Math.max(8, cy + d * Math.sin(a) * 0.8)) };
  });
}
