// Ce qu'il faut corriger quand on retire quelqu'un (spec §35). Pur.
import type { Donnees, Note } from './modele.ts';

export function oublier(d: Donnees, id: string): { notes: Note[]; gestes: string[] } {
  return {
    notes: d.notes.filter((n) => n.presents.includes(id)).map((n) => ({ ...n, presents: n.presents.filter((p) => p !== id) })),
    gestes: d.gestes.filter((g) => g.frere === id).map((g) => g.id)
  };
}
