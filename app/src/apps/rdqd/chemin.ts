// Le chemin d'un projet : sept étapes par rang, en lacet. Géométrie pure, et quelques repères bibliques.
export const LARGEUR = 392;
const PAR_RANG = 7, X0 = 32, PAS = 54.6, Y0 = 46;

export const interligne = (n: number): number => (n > 35 ? 72 : 102);
export const hauteur = (n: number): number => Y0 + (Math.max(1, Math.ceil(n / PAR_RANG)) - 1) * interligne(n) + 58;

const x = (colonne: number): number => Math.round((X0 + colonne * PAS) * 10) / 10;

/** Position de la station `k` (à partir de 1) sur un chemin de `n` stations. */
export function station(k: number, n: number): { x: number; y: number } {
  const i = k - 1, rang = Math.floor(i / PAR_RANG), col = i % PAR_RANG;
  return { x: x(rang % 2 ? PAR_RANG - 1 - col : col), y: Y0 + rang * interligne(n) };
}

/** Le tracé SVG de la première station à la station `jusque`. */
export function trace(jusque: number, n: number): string {
  if (jusque < 1) return '';
  let d = `M${x(0)} ${Y0}`;
  for (let k = 2; k <= jusque; k++) {
    const a = station(k - 1, n), b = station(k, n);
    if (a.y === b.y) d += `H${b.x}`;
    else { const bord = a.x > LARGEUR / 2 ? a.x + 44 : a.x - 44; d += `C${bord} ${a.y} ${bord} ${b.y} ${b.x} ${b.y}`; }
  }
  return d;
}

/** Repères de quelques livres (numéro du livre → chapitre → nom). */
export const JALONS: Record<number, Record<number, string>> = {
  0: { 1: 'Création', 6: 'Noé', 12: 'Abram', 22: 'Morija', 28: 'Béthel', 37: 'Joseph' },
  39: { 5: 'La montagne', 13: 'Paraboles', 17: 'Transfiguration', 28: 'Résurrection' },
  41: { 2: 'Bethléem', 15: 'Le fils perdu', 19: 'Zachée', 24: 'Emmaüs' },
  42: { 2: 'Cana', 4: 'Samarie', 11: 'Lazare', 15: 'La vigne', 20: 'Le tombeau' },
  43: { 2: 'Pentecôte', 7: 'Étienne', 9: 'Damas', 16: 'Philippes', 19: 'Éphèse', 28: 'Rome' }
};
