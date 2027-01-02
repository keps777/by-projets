import { describe, expect, it } from 'vitest';
import { bilanSemaine, completion, parJour, semainesDuMois, vecues } from './semaine.ts';
import { completer } from './modele.ts';
import { blocsPourDuree } from './modeles.ts';

const bloc = { id: 'b', genre: 'priere' as const, titre: 'Prière', minutes: 180 };
const close = completer({ id: '1', jour: '2027-01-02', blocs: [bloc], close: '2027-01-02' });
const prevue = completer({ id: '2', jour: '2027-01-03', blocs: [bloc] });

describe('les retraites à la semaine', () => {
  it('compte le temps vécu : chrono plafonné, sinon le programme d’une retraite close', () => {
    expect(vecues(close, 0)).toBe(10_800);
    expect(vecues(prevue, 0)).toBe(0);
    const chrono = { ...close, cours: { bloc: 'b', depuis: null, passe: { b: 99_999_000 }, avant: { jour: '2027-01-02', heure: 540 } } };
    expect(vecues(chrono, 0)).toBe(10_800);
  });

  it('range par semaine (lundi à dimanche) et par jour', () => {
    expect(bilanSemaine([close, prevue], '2026-12-28', 0)).toEqual({ secondes: 10_800, faites: 1 });
    expect(bilanSemaine([close], '2027-01-04', 0)).toEqual({ secondes: 0, faites: 0 });
    expect([...parJour([close, prevue], 0)]).toEqual([['2027-01-02', 10_800]]);
  });

  it('rattache une semaine au mois de son dimanche', () => {
    expect(semainesDuMois('2027-01')).toEqual(['2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25']);
    expect(completion([close], { minutes: 180, depuis: '2027-01-02' }, '2027-01', 0)).toMatchObject({ fait: 10_800, atteintes: 1, semaines: 5, pct: 20 });
    expect(completion([close], { minutes: 180, depuis: '2027-01-02' }, '2026-12', 0)).toBeNull();
  });
});

describe('la durée à la main', () => {
  const total = (m: number) => blocsPourDuree(m, () => 'x').reduce((s, b) => s + b.minutes, 0);
  it('donne un programme de la durée exacte', () => {
    for (const m of [20, 45, 90, 137, 300, 600, 1000, 2880]) expect(total(m)).toBe(m);
    expect(blocsPourDuree(30, () => 'x')).toHaveLength(1);
    expect(blocsPourDuree(0, () => 'x')).toEqual([]);
    expect(blocsPourDuree(90, () => 'x').every((b) => b.minutes >= 5)).toBe(true);
  });
});
