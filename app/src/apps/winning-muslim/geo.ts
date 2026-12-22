// Géométrie des dessins (roue, anneau, table). Angles en degrés, 0 en haut, sens des aiguilles.
export function point(cx: number, cy: number, r: number, angle: number): [number, number] {
  const a = (angle - 90) * Math.PI / 180;
  const n = (v: number) => Math.round(v * 10) / 10;
  return [n(cx + r * Math.cos(a)), n(cy + r * Math.sin(a))];
}

/** Un secteur de couronne entre les rayons `ri` et `re`, de `de` à `a` degrés. */
export function secteur(cx: number, cy: number, ri: number, re: number, de: number, a: number): string {
  const grand = a - de > 180 ? 1 : 0;
  const [x1, y1] = point(cx, cy, re, de), [x2, y2] = point(cx, cy, re, a), [x3, y3] = point(cx, cy, ri, a), [x4, y4] = point(cx, cy, ri, de);
  return `M${x1} ${y1}A${re} ${re} 0 ${grand} 1 ${x2} ${y2}L${x3} ${y3}A${ri} ${ri} 0 ${grand} 0 ${x4} ${y4}Z`;
}
