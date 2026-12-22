// La géométrie des dessins (ciel de grâces, chaîne des jours, chemin d'un projet), sans rien d'écran.

export const point = (centre: number, rayon: number, degres: number): [number, number] => {
  const a = (degres * Math.PI) / 180;
  return [centre + rayon * Math.cos(a), centre + rayon * Math.sin(a)];
};

export interface Grain { x: number; y: number; r: number; ton: 0 | 1 | 2 }

const OR = Math.PI * (3 - Math.sqrt(5));

/** Points en tournesol entre les rayons r0 et R : un par grâce ou par jour (600 au plus, les derniers). */
export function grain(n: number, R: number, r0: number, centre: number, rmax = 3.4): Grain[] {
  const total = Math.min(600, Math.max(0, Math.floor(n)));
  return Array.from({ length: total }, (_, i) => {
    const r = Math.sqrt(r0 * r0 + (R * R - r0 * r0) * (i / Math.max(1, total - 1)));
    const h = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
    return { x: centre + r * Math.cos(i * OR), y: centre + r * Math.sin(i * OR), r: 1.3 + (rmax - 1.3) * ((h * 7.3) % 1) ** 2, ton: h > 0.72 ? 0 : h > 0.38 ? 1 : 2 };
  });
}

/** La chaîne des jours, en spirale vers le centre (340 × 340) ; au-delà de 120 jours, les points sont répartis. */
export function chaine(jours: number): Grain[] {
  const n = Math.min(120, Math.max(2, jours));
  return Array.from({ length: n }, (_, i) => {
    const f = i / (n - 1);
    const [x, y] = point(170, 154 - 106 * f, f * 2.6 * 360 - 90);
    return { x, y, r: 1.6 + (3 * i) / n, ton: i < n * 0.4 ? 2 : i < n * 0.75 ? 1 : 0 };
  });
}

export interface Case { n: number; x: number; y: number }

/** Le chemin en lacets : 7 jours par rang, un rang vers la droite, le suivant vers la gauche (392 de large). */
export function chemin(jours: number): { cases: Case[]; hauteur: number } {
  const cases = Array.from({ length: jours }, (_, i) => {
    const rang = Math.floor(i / 7), col = i % 7;
    return { n: i + 1, x: 28 + 56 * (rang % 2 ? 6 - col : col), y: 62 + rang * 130 };
  });
  return { cases, hauteur: (cases.at(-1)?.y ?? 0) + 50 };
}

/** Le tracé qui relie les k premiers jours. */
export function trace(cases: readonly Case[], k: number): string {
  return cases.slice(0, Math.max(0, k)).map((c, i) => {
    if (!i) return `M${c.x} ${c.y}`;
    const p = cases[i - 1];
    if (p.y === c.y) return `H${c.x}`;
    const dx = p.x > 200 ? 34 : -34;
    return `C${p.x + dx} ${p.y + 20} ${c.x + dx} ${c.y - 20} ${c.x} ${c.y}`;
  }).join('');
}
