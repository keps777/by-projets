// Arcs et anneaux pour les roues (angles en degrés, 0 en haut, dans le sens des aiguilles).
export const point = (cx: number, cy: number, r: number, angle: number): [number, number] => {
  const a = ((angle - 90) * Math.PI) / 180;
  return [Math.round((cx + r * Math.cos(a)) * 10) / 10, Math.round((cy + r * Math.sin(a)) * 10) / 10];
};

export function anneau(cx: number, cy: number, dedans: number, dehors: number, de: number, a: number): string {
  const grand = a - de > 180 ? 1 : 0;
  return `M${point(cx, cy, dehors, de)}A${dehors} ${dehors} 0 ${grand} 1 ${point(cx, cy, dehors, a)}L${point(cx, cy, dedans, a)}A${dedans} ${dedans} 0 ${grand} 0 ${point(cx, cy, dedans, de)}z`;
}
