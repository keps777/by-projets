import { describe, expect, it } from 'vitest';
import { paragraphes } from './paragraphes.ts';

const v = (c: number, n: number) => ({ c, v: n });

describe('paragraphes', () => {
  const lignes = [1, 2, 3, 4, 5].map((n) => v(1, n));

  it('regroupe les versets jusqu’au début du paragraphe suivant', () => {
    expect(paragraphes(lignes, [[1, 4]]).map((b) => b.map((x) => x.v))).toEqual([[1, 2, 3], [4, 5]]);
  });

  it('garde un verset par ligne sans découpage', () => {
    expect(paragraphes(lignes, null)).toHaveLength(5);
  });

  it('suit le découpage du chapitre de chaque verset', () => {
    expect(paragraphes([v(1, 1), v(1, 2), v(2, 1), v(2, 2)], [[1], [2]]).map((b) => b.length)).toEqual([3, 1]);
  });
});
