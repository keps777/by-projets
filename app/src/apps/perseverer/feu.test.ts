import { describe, expect, it } from 'vitest';
import { angles, placer } from './feu.ts';
import type { Etat } from './logique.ts';

const e = (id: string, ecart: boolean): Etat => ({ frere: { id, prenom: id, tel: '', rythme: 21, ajoute: '2026-01-01', nouvelles: [] }, derniere: null, jours: 0, ecart });

describe('autour du feu', () => {
  it('répartit devant, en laissant le haut à la flamme', () => {
    expect(angles(1)).toEqual([90]);
    expect(angles(2)).toEqual([54, 126]);
    const a = angles(10);
    expect(a[0]).toBe(-52);
    expect(a.at(-1)).toBeCloseTo(232);
  });
  it('sépare ceux à l’écart et compte ceux qu’on ne peut pas dessiner', () => {
    const etats = [...Array.from({ length: 16 }, (_, i) => e(`p${String(i).padStart(2, '0')}`, false)), ...['a', 'b', 'c', 'd'].map((x) => e(x, true))];
    const p = placer(etats);
    expect(p.presents).toHaveLength(14);
    expect(p.autresPresents).toBe(2);
    expect(p.loin.map((s) => s.etat.frere.id)).toEqual(['a', 'b', 'c']);
    expect(p.autresLoin).toBe(1);
    expect(p.presents[0].nom).toBe(false);
  });
  it('dessine toujours la personne choisie', () => {
    const etats = ['a', 'b', 'c', 'd'].map((x) => e(x, true));
    expect(placer(etats, 'd').loin.map((s) => s.etat.frere.id)).toEqual(['d', 'a', 'b']);
  });
});
