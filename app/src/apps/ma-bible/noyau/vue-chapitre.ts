// Un chapitre (découpage Louis Segond) tel qu'on l'affiche en Segond, en Darby ou dans les deux (spec §38). Pur.
import { nbVersets, versDarby, type Ref } from './numerotation.ts';

export type Choix = 'lsg' | 'darby' | 'deux';
export interface Ligne {
  /** Repère stable de la ligne. */ cle: string;
  version: 'lsg' | 'darby';
  /** Chapitre et verset dans la version affichée. */ c: number; v: number;
  /** « 3 », ou « 32:1 » quand le verset vient d'un chapitre voisin. */ numero: string;
  texte: string;
  /** Les mêmes versets en numérotation Darby (surlignages). */ refs: Ref[];
  /** « Les deux » : le texte Darby en face (absent si la ligne du dessus le porte déjà). */
  autre: Ligne | null;
}

const numero = (chap: number, c: number, v: number) => (c === chap ? String(v) : `${c}:${v}`);

/** Les versets Darby qui couvrent le chapitre Segond `c`, dans l'ordre, chacun une fois. */
export function refsDarby(l: number, c: number): Ref[] {
  const vus = new Set<string>();
  const sortie: Ref[] = [];
  for (let v = 1; v <= nbVersets(l, c); v++) for (const r of versDarby('lsg', l, c, v)) if (!vus.has(`${r}`)) { vus.add(`${r}`); sortie.push(r); }
  return sortie;
}

const ligneDarby = (chap: number, textes: string[][], [c, v]: Ref): Ligne | null => {
  const texte = textes[c - 1]?.[v - 1]?.trim();
  return texte ? { cle: `d${c}.${v}`, version: 'darby', c, v, numero: numero(chap, c, v), texte, refs: [[c, v]], autre: null } : null;
};

export function vueChapitre(choix: Choix, l: number, c: number, textes: { lsg?: string[][] | null; darby?: string[][] | null }): Ligne[] {
  if (choix === 'darby') return refsDarby(l, c).flatMap((r) => ligneDarby(c, textes.darby ?? [], r) ?? []);
  const vus = new Set<string>();
  return (textes.lsg?.[c - 1] ?? []).map((texte, i): Ligne => {
    const refs = versDarby('lsg', l, c, i + 1);
    let autre: Ligne | null = null;
    if (choix === 'deux') {
      const parts = refs.filter((r) => !vus.has(`${r}`)).flatMap((r) => { vus.add(`${r}`); return ligneDarby(c, textes.darby ?? [], r) ?? []; });
      if (parts.length) autre = parts.length === 1 ? parts[0] : { ...parts[0], numero: `${parts[0].numero}-${parts[parts.length - 1].v}`, texte: parts.map((p) => p.texte).join(' '), refs: parts.flatMap((p) => p.refs) };
    }
    return { cle: `s${c}.${i + 1}`, version: 'lsg', c, v: i + 1, numero: String(i + 1), texte, refs, autre };
  });
}
