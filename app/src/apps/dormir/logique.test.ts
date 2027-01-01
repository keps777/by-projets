import { describe, expect, it } from 'vitest';
import { DEFAUT, composer, coucherVise, duree, ecart, journees, minutes, moyennes, soiree, tenue } from './logique.ts';

const nuit = (jour: string, de: string, a: string) => composer(jour as never, de, a)!;

describe('dormir', () => {
  it('déduit l’heure du coucher, de part et d’autre de minuit', () => {
    expect(coucherVise(DEFAUT)).toBe(22 * 60);
    expect(coucherVise({ ...DEFAUT, duree: 270 })).toBe(30);
    expect(ecart(23 * 60, 30)).toBe(-90);
  });

  it('place le coucher la veille quand il faut', () => {
    expect(minutes(nuit('2027-01-02', '22:30', '05:00'))).toBe(390);
    expect(minutes(nuit('2027-01-02', '01:00', '05:00'))).toBe(240);
    expect(composer('2027-01-02' as never, '04:50', '05:00')).toBeNull();
    expect(duree(390)).toBe('6 h 30');
  });

  it('dit combien de temps reste, puis le retard', () => {
    expect(soiree(19 * 60 + 50, 22 * 60)).toEqual({ retard: false, dans: 130 });
    expect(soiree(22 * 60 + 25, 22 * 60)).toEqual({ retard: true, dans: 25 });
    expect(soiree(9 * 60, 22 * 60)).toEqual({ retard: false, dans: 13 * 60 });
  });

  it('range les nuits par jour du lever, siestes comprises', () => {
    const js = journees([nuit('2027-01-01', '22:00', '05:00'), nuit('2027-01-02', '23:00', '05:00'), nuit('2027-01-02', '13:00', '14:00')]);
    expect(js.map((j) => [j.jour, j.duree])).toEqual([['2027-01-02', 420], ['2027-01-01', 420]]);
    // Assez dormi avec la sieste, mais couché une heure trop tard : pas tenue.
    expect(js.map((j) => tenue(j, DEFAUT))).toEqual([false, true]);
    expect(moyennes(js, DEFAUT)).toMatchObject({ nuits: 2, duree: 420, coucher: 22 * 60 + 30, lever: 300, regularite: 30, tenues: 1 });
  });
});
