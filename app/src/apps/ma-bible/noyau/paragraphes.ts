// Le découpage en paragraphes (spec §38) : par livre, par chapitre, les versets qui en ouvrent un. Pur.

/** Chapitres → numéros des versets qui ouvrent un paragraphe. */
export type DebutsLivre = number[][];

/** Range les lignes par paragraphe. Sans découpage connu : une ligne par verset. */
export function paragraphes<T extends { c: number; v: number }>(lignes: T[], debuts: DebutsLivre | null | undefined): T[][] {
  if (!debuts) return lignes.map((x) => [x]);
  const blocs: T[][] = [];
  for (const x of lignes) {
    if (!blocs.length || debuts[x.c - 1]?.includes(x.v)) blocs.push([x]);
    else blocs[blocs.length - 1].push(x);
  }
  return blocs;
}
