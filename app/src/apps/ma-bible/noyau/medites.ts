// Les versets médités avec RDQD, en numérotation Darby (spec §38). Pur.
import type { Rencontre } from '../../rdqd/modele.ts';
import { citer } from '../../rdqd/modele.ts';
import { chapitreDiffere, nbVersets, versDarby } from './numerotation.ts';

/** La version dont un passage porte les numéros, reconnue à sa citation quand les numérotations diffèrent. */
export function versionDuBloc(b: { l: number; c: number; de: number; a: number; cite: string; nom?: string }, textes: Record<string, string[][] | undefined>): string {
  if (b.nom) return 'kjv';
  if (!chapitreDiffere('lsg', b.l, b.c) && !chapitreDiffere('martin', b.l, b.c)) return 'darby';
  if (!b.de) return 'darby';
  return ['darby', 'lsg', 'martin'].find((v) => textes[v]?.[b.c - 1] && citer(textes[v]![b.c - 1], b.de, b.a) === b.cite) ?? 'darby';
}

/** « chapitre.verset » (Darby) → identifiants des rencontres, la plus récente d'abord. */
export function medites(l: number, rencontres: Rencontre[], textes: Record<string, string[][] | undefined> = {}): Map<string, string[]> {
  const m = new Map<string, string[]>();
  const tri = [...rencontres].sort((x, y) => y.jour.localeCompare(x.jour) || (y.debut ?? 0) - (x.debut ?? 0));
  for (const r of tri) for (const b of r.blocs) {
    if (b.l !== l) continue;
    const version = versionDuBloc(b, textes);
    const [de, a] = b.de ? [b.de, Math.max(b.de, b.a)] : [1, textes[version]?.[b.c - 1]?.length ?? nbVersets(l, b.c)];
    for (let v = de; v <= a; v++) for (const [c, w] of versDarby(version, l, b.c, v)) {
      const k = `${c}.${w}`, ids = m.get(k);
      if (!ids) m.set(k, [r.id]); else if (!ids.includes(r.id)) ids.push(r.id);
    }
  }
  return m;
}
