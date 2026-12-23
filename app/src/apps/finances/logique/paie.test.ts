import { describe, expect, it } from 'vitest';
import { arriveeEnAvance, dimancheSuivant, paieDepuis, paiesEntre, periodeDe, premiereAVenir } from './paie.ts';

describe('rythme de la paie', () => {
  it('trouve la période, avec une date de référence passée ou à venir', () => {
    const p = { debut: '2026-12-18', fin: '2026-12-31', suivante: '2027-01-01' };
    expect(periodeDe('2026-12-18', '2026-12-22')).toEqual(p);
    expect(periodeDe('2027-01-01', '2026-12-22')).toEqual(p);
    expect(periodeDe('2026-12-18', '2026-12-31')).toEqual(p);
    expect(periodeDe('2026-12-18', '2027-01-01').debut).toBe('2027-01-01');
  });
  it('liste les paies, bornes comprises', () => {
    expect(paiesEntre('2026-12-18', '2026-12-18', '2027-01-15')).toEqual(['2026-12-18', '2027-01-01', '2027-01-15']);
    expect(paieDepuis('2026-12-18', '2026-12-19')).toBe('2027-01-01');
    expect(paiesEntre('2026-12-18', '2026-01-01', '2026-12-31')).toHaveLength(26);
  });
  it('accepte une paie arrivée en avance, sans la compter deux fois', () => {
    const p = periodeDe('2026-12-18', '2026-12-30');
    expect(arriveeEnAvance('2026-12-27', p.suivante)).toBe(false);
    expect(arriveeEnAvance('2026-12-31', p.suivante)).toBe(true);
    expect(premiereAVenir(p, false, false)).toBe('2026-12-18');
    expect(premiereAVenir(p, true, false)).toBe('2027-01-01');
    expect(premiereAVenir(p, true, true)).toBe('2027-01-15');
  });
  it('place le don au dimanche', () => {
    expect(dimancheSuivant('2026-12-18')).toBe('2026-12-20');
    expect(dimancheSuivant('2026-12-20')).toBe('2026-12-20');
  });
});
