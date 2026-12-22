// Placement des personnes autour du centre, en pourcentage d'un cadre de 392 × 352.
export const CADRE = { l: 392, h: 352, cx: 196, cy: 172 };
export interface Place { id: string; x: number; y: number; grand: boolean }

const place = (id: string, angle: number, rx: number, ry: number, grand: boolean): Place => {
  const a = (angle * Math.PI) / 180;
  return { id, grand, x: CADRE.cx + rx * Math.cos(a), y: CADRE.cy + ry * Math.sin(a) };
};

export const MAX_GRANDS = 6;
export const MAX_PETITS = 8;

const ecart = (a: number, b: number) => Math.abs(((((a - b) % 360) + 540) % 360) - 180);

/** Les angles libres entre les rayons des grands, où poser les petits. */
function libres(rayons: number[]): number[] {
  const marge = rayons.length >= 5 ? 15 : 24;
  return Array.from({ length: 24 }, (_, i) => -112 + i * 15).filter((a) => rayons.every((r) => ecart(a, r) >= marge));
}

/** Les grands (à bénir) sur le cercle extérieur, à égale distance ; les petits entre eux, sur le cercle intérieur. */
export function placer(grands: string[], petits: string[]): Place[] {
  const g = grands.slice(0, MAX_GRANDS), p = petits.slice(0, MAX_PETITS);
  const rayons = g.map((_, i) => -112 + (i * 360) / g.length);
  const creux = libres(rayons);
  return [
    ...g.map((id, i) => place(id, rayons[i], 140, 134, true)),
    ...p.map((id, i) => place(id, creux[Math.floor(((i + 0.5) * creux.length) / p.length)], 108, 102, false))
  ];
}
