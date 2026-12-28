import { describe, expect, it } from 'vitest';
import { avancement, coupDOeil, fenetre } from './objectifs.ts';

// Le 28 décembre 2026 est un lundi.
const temps = new Map([['2026-12-20', 600], ['2026-12-27', 1200], ['2026-12-28', 1800], ['2026-12-30', 900]]);

describe('les objectifs de temps', () => {
  it('prend la période en cours, dans les bornes de l’objectif', () => {
    expect(fenetre({ periode: 'jour', cible: 60, debut: '2026-12-01', fin: null }, '2026-12-28')).toEqual({ de: '2026-12-28', a: '2026-12-28' });
    expect(fenetre({ periode: 'semaine', cible: 60, debut: '2026-12-29', fin: null }, '2026-12-30')).toEqual({ de: '2026-12-29', a: '2027-01-03' });
    expect(fenetre({ periode: 'mois', cible: 60, debut: '2026-01-01', fin: '2026-12-29' }, '2026-12-28')).toEqual({ de: '2026-12-01', a: '2026-12-29' });
    expect(fenetre({ periode: 'total', cible: 60, debut: '2026-12-25', fin: null }, '2026-12-28')).toEqual({ de: '2026-12-25', a: null });
  });
  it('dit le fait, le reste et le rythme par jour', () => {
    expect(avancement({ periode: 'jour', cible: 3600, debut: '2026-12-01', fin: null }, temps, '2026-12-28')).toMatchObject({ fait: 1800, reste: 1800, part: 0.5, parJour: null });
    const semaine = avancement({ periode: 'semaine', cible: 6300, debut: '2026-12-01', fin: null }, temps, '2026-12-28');
    expect(semaine).toMatchObject({ fait: 2700, reste: 3600, joursRestants: 7 });
    expect(semaine.parJour).toBeCloseTo(3600 / 7);
    expect(avancement({ periode: 'total', cible: 3000, debut: '2026-12-27', fin: '2026-12-31' }, temps, '2026-12-28')).toMatchObject({ fait: 3900, reste: 0, part: 1, parJour: null });
  });
  it('dit quand la date est passée, et se passe de cible', () => {
    expect(avancement({ periode: 'total', cible: 9000, debut: '2026-12-01', fin: '2026-12-27' }, temps, '2026-12-28')).toMatchObject({ clos: true, joursRestants: 0, parJour: null, fait: 1800 });
    expect(avancement({ periode: 'total', cible: null, debut: '2026-12-01', fin: null }, temps, '2026-12-28')).toMatchObject({ part: null, reste: 0 });
  });
  it('résume le jour, la semaine, le mois et sept jours', () => {
    const r = coupDOeil(temps, '2026-12-28');
    expect([r.jour, r.semaine, r.mois]).toEqual([1800, 1800, 3600]);
    expect(r.sept.map((j) => j.secondes)).toEqual([0, 0, 0, 0, 0, 1200, 1800]);
    expect(r.sept[0].jour).toBe('2026-12-22');
  });
});
