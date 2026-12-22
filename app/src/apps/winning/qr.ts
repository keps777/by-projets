// Code à scanner (QR) : octets UTF-8, correction « M », versions 1 à 10 (213 octets au plus). Aucune dépendance (spec §29).
const TOTAL = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
const CORRECTION = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
const BLOCS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const ALIGNEMENT = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const MASQUES: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0, (_, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
];

/** Produit dans le corps de Galois GF(256) du format QR. */
function produit(a: number, b: number): number {
  let r = 0;
  for (let i = 7; i >= 0; i--) { r = (r << 1) ^ ((r >>> 7) * 0x11d); r ^= ((b >>> i) & 1) * a; }
  return r & 0xff;
}

/** Octets de correction Reed-Solomon d'un bloc. */
function reste(donnees: number[], degre: number): number[] {
  let gen = [1];
  for (let i = 0, racine = 1; i < degre; i++, racine = produit(racine, 2)) gen = [...gen, 0].map((c, j) => c ^ (j ? produit(gen[j - 1], racine) : 0));
  const r = new Array<number>(degre).fill(0);
  for (const octet of donnees) { const f = octet ^ r.shift()!; r.push(0); for (let j = 0; j < degre; j++) r[j] ^= produit(gen[j + 1], f); }
  return r;
}

/** Suite d'octets du code : données bourrées, découpées en blocs, corrigées puis entrelacées. */
function octetsDuCode(texte: Uint8Array, v: number): number[] {
  const nbBlocs = BLOCS[v - 1], ec = CORRECTION[v - 1], capacite = TOTAL[v - 1] - ec * nbBlocs;
  const bits: number[] = [];
  const pousser = (val: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  pousser(4, 4); pousser(texte.length, v < 10 ? 8 : 16); texte.forEach((o) => pousser(o, 8));
  pousser(0, Math.min(4, capacite * 8 - bits.length)); pousser(0, (8 - (bits.length % 8)) % 8);
  const d = Array.from({ length: bits.length / 8 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
  for (let i = 0; d.length < capacite; i++) d.push(i % 2 ? 0x11 : 0xec);
  const court = Math.floor(capacite / nbBlocs), longs = capacite % nbBlocs;
  const blocs: number[][] = [];
  for (let b = 0, i = 0; b < nbBlocs; b++) { const n = court + (b >= nbBlocs - longs ? 1 : 0); blocs.push(d.slice(i, (i += n))); }
  const corr = blocs.map((b) => reste(b, ec));
  const sortie: number[] = [];
  for (let i = 0; i <= court; i++) for (const b of blocs) if (i < b.length) sortie.push(b[i]);
  for (let i = 0; i < ec; i++) for (const c of corr) sortie.push(c[i]);
  return sortie;
}

const bch = (val: number, poly: number, degre: number) => { let r = val; for (let i = 0; i < degre; i++) r = (r << 1) ^ ((r >>> (degre - 1)) * poly); return (val << degre) | r; };

/** Gêne à la lecture d'un motif : longues files, carrés unis, déséquilibre noir / blanc. */
function penalite(g: boolean[][]): number {
  const n = g.length;
  let p = 0, noirs = 0;
  for (let a = 0; a < n; a++) for (const horizontal of [true, false]) for (let b = 1, file = 1; b <= n; b++) {
    const lire = (i: number) => (horizontal ? g[a][i] : g[i][a]);
    if (b < n && lire(b) === lire(b - 1)) file++;
    else { if (file >= 5) p += file - 2; file = 1; }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (g[y][x]) noirs++;
    if (x && y && g[y][x] === g[y][x - 1] && g[y][x] === g[y - 1][x] && g[y][x] === g[y - 1][x - 1]) p += 3;
  }
  return p + 10 * Math.floor(Math.abs((noirs * 20) / (n * n) - 10));
}

/** La grille du code (true = noir), ou null si le texte est vide ou trop long. */
export function codeQR(texte: string): boolean[][] | null {
  const octets = new TextEncoder().encode(texte);
  const v = TOTAL.findIndex((t, i) => octets.length + (i < 9 ? 2 : 3) <= t - CORRECTION[i] * BLOCS[i]) + 1;
  if (!octets.length || !v) return null;
  const n = 17 + 4 * v;
  const g = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const fixe = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const poser = (x: number, y: number, noir: boolean) => { g[y][x] = noir; fixe[y][x] = true; };
  for (let i = 0; i < n; i++) { poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
    if (x >= 0 && x < n && y >= 0 && y < n) poser(x, y, d !== 2 && d !== 4);
  }
  const al = ALIGNEMENT[v - 1];
  al.forEach((cx, i) => al.forEach((cy, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poser(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  if (v >= 7) { const bits = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const noir = ((bits >>> i) & 1) === 1, a = n - 11 + (i % 3), b = Math.floor(i / 3); poser(a, b, noir); poser(b, a, noir); } }
  const format = (masque: number) => {
    const bits = bch(masque, 0x537, 10) ^ 0x5412, bit = (i: number) => ((bits >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) poser(8, i, bit(i));
    poser(8, 7, bit(6)); poser(8, 8, bit(7)); poser(7, 8, bit(8));
    for (let i = 9; i < 15; i++) poser(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) poser(n - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) poser(8, n - 15 + i, bit(i));
    poser(8, n - 8, true);
  };
  format(0);
  const flux = octetsDuCode(octets, v);
  for (let droite = n - 1, i = 0; droite >= 1; droite -= 2) {
    if (droite === 6) droite = 5;
    for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) {
      const x = droite - j, y = ((droite + 1) & 2) === 0 ? n - 1 - k : k;
      if (!fixe[y][x] && i < flux.length * 8) { g[y][x] = ((flux[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }
  const masquer = (m: number) => { format(m); return g.map((l, y) => l.map((c, x) => (fixe[y][x] ? c : c !== MASQUES[m](x, y)))); };
  let meilleur = masquer(0), note = penalite(meilleur);
  for (let m = 1; m < 8; m++) { const essai = masquer(m), p = penalite(essai); if (p < note) { meilleur = essai; note = p; } }
  return meilleur;
}
