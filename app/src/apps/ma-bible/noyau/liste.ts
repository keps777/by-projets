// La liste des surlignages et des notes (spec §38) : les versets qui se suivent, de même couleur, font un seul passage. Pur.
import type { Etat, Mot } from './marquage.ts';

export interface Passage {
  cle: string; l: number; /** Chapitre et versets (Darby). */ c: number; versets: number[];
  k: string | null; note: string; jour: string; mot: Mot | null;
}

export function passages(etats: Map<string, Etat>): Passage[] {
  const sortie: Passage[] = [];
  for (const [cle, e] of etats) {
    const [l, c] = cle.split('.').map(Number);
    if (!Number.isInteger(l) || !Number.isInteger(c) || l < 0 || l > 65) continue;
    // La note d'un verset sans couleur mais aux mots surlignés accompagne le premier de ces mots.
    const surMots = new Set(e.mots.map((m) => m.v).filter((v) => !e.versets[v]));
    const marques = [...new Set([...Object.keys(e.versets), ...Object.keys(e.notes)].map(Number))].filter((v) => !surMots.has(v)).sort((a, b) => a - b);
    let dernier: Passage | null = null;
    for (const v of marques) {
      const k = e.versets[v] ?? null, note = e.notes[v] ?? '', jour = e.dates[v] ?? '';
      if (dernier && !note && k && dernier.k === k && dernier.versets[dernier.versets.length - 1] === v - 1) {
        dernier.versets.push(v);
        if (jour > dernier.jour) dernier.jour = jour;
        continue;
      }
      dernier = { cle: `${cle}.${v}`, l, c, versets: [v], k, note, jour, mot: null };
      sortie.push(dernier);
    }
    for (const m of e.mots) {
      const note = surMots.delete(m.v) ? e.notes[m.v] ?? '' : '';
      sortie.push({ cle: `${cle}.${m.i}`, l, c, versets: [m.v], k: m.k, note, jour: m.j ?? '', mot: m });
    }
  }
  return sortie.sort((a, b) => a.l - b.l || a.c - b.c || a.versets[0] - b.versets[0] || (a.mot?.d ?? -1) - (b.mot?.d ?? -1));
}
