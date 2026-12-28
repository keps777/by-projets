import { describe, expect, it } from 'vitest';
import { aller, blocDe, commencer, pauser, reprendre, reste, secondes } from './cours.ts';
import type { Bloc } from './modele.ts';

const blocs: Bloc[] = [
  { id: 'a', genre: 'priere', titre: 'Ouvrir', minutes: 10 },
  { id: 'b', genre: 'bible', titre: 'Lire', minutes: 20 },
  { id: 'c', genre: 'priere', titre: 'Merci', minutes: 5 }
];
const avant = { jour: '2026-12-28', heure: 540 };
const min = 60_000;

describe('chrono de retraite', () => {
  it('décompte le bloc, puis passe en dépassement sans avancer seul', () => {
    const c = commencer(blocs, 0, avant);
    expect(reste(c, blocs, 4 * min)).toBe(360);
    expect(reste(c, blocs, 12 * min)).toBe(-120);
    expect(blocDe(c, blocs).id).toBe('a');
  });
  it('la pause ne compte pas', () => {
    let c = pauser(commencer(blocs, 0, avant), 3 * min);
    expect(reste(c, blocs, 30 * min)).toBe(420);
    c = reprendre(c, 30 * min);
    expect(reste(c, blocs, 31 * min)).toBe(360);
  });
  it('garde le temps de chaque bloc en passant de l’un à l’autre, et relance après une pause', () => {
    let c = commencer(blocs, 0, avant);
    c = aller(c, 'b', 15 * min);
    c = pauser(c, 20 * min);
    c = aller(c, 'a', 40 * min);
    expect(c.depuis).toBe(40 * min);
    const r = { blocs, cours: c };
    expect(secondes(r, 41 * min, 'priere')).toBe(16 * 60);
    expect(secondes(r, 41 * min, 'priere', true)).toBe(10 * 60);
    expect(secondes(r, 41 * min)).toBe(21 * 60);
  });
  it('un bloc disparu ramène au premier ; sans chrono, rien', () => {
    expect(blocDe({ bloc: 'x', depuis: null, passe: {}, avant }, blocs).id).toBe('a');
    expect(secondes({ blocs, cours: null }, 0)).toBe(0);
  });
});
