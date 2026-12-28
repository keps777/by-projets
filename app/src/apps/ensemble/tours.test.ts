import { describe, expect, it } from 'vitest';
import { allerAuTour, annonce, atteints, construireTours, creer, LIBRE, minuteur, pauser, reprendre, resteTour, secondes } from './tours.ts';

const elements = [{ cle: 's:1', titre: 'La mère', point: '', sujet: '1' }, { cle: 'p:2', titre: '21 jours', point: '', projet: '2' }, { cle: 's:3', titre: 'Le visa', point: '', sujet: '3' }];
const direct = () => creer({ id: 'd', jour: '2026-12-22', debut: 1230, avec: ['p'], noms: ['Paul'], tourMin: 5, elements }, 0);

describe('les tours', () => {
  it('passe de moi à l’autre, puis ensemble', () => {
    expect(construireTours(elements, ['Paul']).map((t) => annonce(t.qui))).toEqual(['À toi', 'Paul prie', 'Ensemble']);
    expect(construireTours(elements, []).map((t) => t.qui)).toEqual(['Ensemble', 'Ensemble', 'Ensemble']);
    expect(construireTours([], ['Paul'])[0].titre).toBe(LIBRE.titre);
  });
  it('ne compte pas les pauses', () => {
    let d = pauser(direct(), 60_000);
    expect(secondes(d, 500_000)).toBe(60);
    d = reprendre(d, 500_000);
    expect(secondes(d, 530_000)).toBe(90);
    expect(resteTour(d, 530_000)).toBe(210);
  });
  it('relance le minuteur à chaque tour et retient le plus loin atteint', () => {
    let d = allerAuTour(direct(), 1, 100_000);
    expect(resteTour(d, 110_000)).toBe(290);
    expect(atteints(d)).toEqual({ sujets: ['1'], projets: ['2'] });
    d = allerAuTour(d, 9, 120_000);
    expect([d.i, d.vu]).toEqual([2, 2]);
    expect(atteints(d).sujets).toEqual(['1', '3']);
  });
  it('affiche le minuteur, y compris au-delà', () => {
    expect([minuteur(222), minuteur(-12), minuteur(3723)]).toEqual(['3:42', '+0:12', '1:02:03']);
  });
});
