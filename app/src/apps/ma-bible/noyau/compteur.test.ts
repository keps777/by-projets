import { describe, expect, it } from 'vitest';
import { LIVRES } from '@core/bible.ts';
import { chapitresDe, chapitresDuLivre, compter, derniere, resumeChapitres, sans, type Lecture } from './compteur.ts';

const lu = (j: string | null, ...ch: [number, number][]): Lecture => ({ j, h: 600, vs: 'lsg', ch });
// Le 28 décembre 2026 est un lundi.
const AUJ = '2026-12-30';

describe('compteur', () => {
  it('commence à zéro', () => {
    const b = compter([], AUJ);
    expect([b.chapitres, b.versets, b.lectures, b.bible, b.tour, b.jour.chapitres, b.semaine.chapitres]).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(b.livres).toHaveLength(66);
  });

  it('distingue les chapitres lus des lectures, le jour et la semaine', () => {
    const b = compter([lu(AUJ, [42, 3]), lu('2026-12-28', [42, 3]), lu('2026-12-27', [0, 1]), lu(null, [42, 4])], AUJ);
    expect(b.chapitres).toBe(3);
    expect(b.lectures).toBe(4);
    expect(b.versets).toBe(36 + 31 + 54);
    expect(b.versetsLectures).toBe(36 * 2 + 31 + 54);
    expect([b.ancien, b.nouveau]).toEqual([1, 2]);
    expect(b.fois.get('42.3')).toBe(2);
    expect(b.jour).toEqual({ chapitres: 1, versets: 36 });
    expect(b.semaine.chapitres).toBe(2);
    expect(b.semaine.jours).toEqual([1, 0, 1, 0, 0, 0, 0]);
    expect(b.livres[42]).toEqual({ lus: 2, fois: 0 });
  });

  it('compte les livres et la Bible entière lus plusieurs fois', () => {
    const tout = chapitresDe(0, 66);
    expect(tout).toHaveLength(1189);
    const b = compter([lu(null, ...tout), lu(AUJ, ...chapitresDuLivre(63))], AUJ);
    expect([b.chapitres, b.versets, b.ancien, b.nouveau, b.bible, b.tour]).toEqual([1189, 31102, 929, 260, 1, LIVRES[63].chapitres]);
    expect(b.livres[63].fois).toBe(2);
    expect(compter([lu(null, ...tout), lu(null, ...tout)], AUJ).bible).toBe(2);
  });

  it('ignore ce qui n’est pas un chapitre', () => {
    expect(compter([lu(AUJ, [66, 1], [0, 51], [0, 0])], AUJ).lectures).toBe(0);
  });

  it('retire la lecture la plus récente, les « déjà lu » en dernier', () => {
    const es = [{ id: 'a', ...lu(null, [0, 1], [0, 2]) }, { id: 'b', ...lu('2026-12-01', [0, 1]) }, { id: 'c', ...lu(AUJ, [0, 1]) }];
    expect(derniere(es, 0, 1)!.id).toBe('c');
    expect(derniere(es, 0, 2)!.id).toBe('a');
    expect(derniere(es, 0, 3)).toBeUndefined();
    expect(sans(es[0], 0, 1)!.ch).toEqual([[0, 2]]);
    expect(sans(es[2], 0, 1)).toBeNull();
  });

  it('résume un lot', () => {
    expect(resumeChapitres([[0, 1], [0, 2], [0, 3], [0, 5]])).toBe('Genèse 1-3, 5');
    expect(resumeChapitres(chapitresDuLivre(7))).toBe('Ruth');
  });
});
