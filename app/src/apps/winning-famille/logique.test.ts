import { describe, expect, it } from 'vitest';
import { annee, aVenir, fileDuJour, fractionAnnee, initiale, paques, porter, prochaine, semaine, titreDu } from './logique.ts';
import type { Date_, Proche } from './modele.ts';

const p = (id: string, plus: Partial<Proche> = {}): Proche => ({ id, nom: id, lien: '', question: '', intentions: [], prie: [], cree: '2026-12-01', ...plus });
const d = (jour: string, annuel: boolean): Date_ => ({ id: jour, titre: 't', proche: '', jour, annuel, geste: '' });
const J = '2026-12-22';

describe('geste du jour', () => {
  const liste = [
    p('futur', { prochain: { genre: 'repas', texte: '', jour: '2026-12-26' } }),
    p('oublie', { prie: ['2026-12-01'] }),
    p('recent', { prie: ['2026-12-21'] }),
    p('libre', { prochain: { genre: 'message', texte: '' } }),
    p('echu', { prochain: { genre: 'appel', texte: '', jour: J } })
  ];
  it('prend l’échu, puis le sans jour, puis le moins porté ; le futur passe après', () => {
    expect(fileDuJour(liste, J).map((x) => x.id)).toEqual(['echu', 'libre', 'oublie', 'recent', 'futur']);
  });
  it('écrit le titre selon le geste', () => {
    expect(titreDu(liste[4], J)).toBe('Appelle echu');
    expect(titreDu(liste[0], J)).toBe('Prie pour futur');
  });
  it('porte un proche une seule fois par jour', () => {
    const a = porter(p('a'), J);
    expect(porter(a, J).prie).toEqual([J]);
  });
});

it('initiale : le prénom plutôt que le rôle', () => {
  expect(initiale('Oncle paul')).toBe('P');
  expect(initiale('  ')).toBe('?');
});

it('semaine : fait, aujourd’hui, prévu', () => {
  const s = semaine(J, [p('a', { prochain: { genre: 'repas', texte: '', jour: '2026-12-26' } })], [{ id: 'g', proche: 'a', genre: 'appel', jour: '2026-12-21' }], []);
  expect(s.map((c) => c.etat)).toEqual(['fait', 'aujourdhui', 'vide', 'vide', 'vide', 'prevu', 'vide']);
  expect(s[5].icone).toBe('bol');
});

describe('dates', () => {
  it('reviennent chaque année, ou passent', () => {
    expect(prochaine(d('2000-01-09', true), J)).toBe('2027-01-09');
    expect(prochaine(d('2000-12-25', true), J)).toBe('2026-12-25');
    expect(prochaine(d('2024-02-29', true), J)).toBe('2027-02-28');
    expect(prochaine(d('2026-03-28', false), J)).toBeNull();
  });
  it('sont rangées de la plus proche à la plus lointaine', () => {
    expect(aVenir([d('2000-01-09', true), d('2000-12-25', true)], J).map((e) => e.dans)).toEqual([3, 18]);
  });
  it('calcule Pâques et la place sur la roue', () => {
    expect([paques(2026), paques(2027), paques(2028)]).toEqual(['2026-04-05', '2027-03-28', '2028-04-16']);
    expect(fractionAnnee('2026-01-01')).toBe(0);
  });
});

it('compte l’année mois par mois', () => {
  const m = annee('2026', [{ id: '1', proche: 'a', genre: 'appel', jour: '2026-03-02' }, { id: '2', proche: 'a', genre: 'appel', jour: '2025-03-02' }], [{ id: 'e', proche: '', jour: '2026-12-01', texte: 'x' }]);
  expect([m[2].gestes, m[11].exauces]).toEqual([1, 1]);
});
