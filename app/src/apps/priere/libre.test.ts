import { describe, expect, it } from 'vitest';
import { bulletinDe, choisir, cleBulletin, detail, ecoule, estMoment, figer, momentsPries, relancer, type Onglets } from './libre.ts';

const vide: Onglets = { actif: null, depuis: 0, passe: {} };

describe('le chrono libre et ses onglets', () => {
  it('donne le temps à l’onglet actif seulement', () => {
    let o = choisir(vide, 'louange', 10_000);
    o = choisir(o, 'merci', 70_000);
    expect(ecoule(o, 'louange', 200_000)).toBe(60_000);
    expect(ecoule(o, 'merci', 130_000)).toBe(60_000);
    expect(ecoule(o, 'attente', 130_000)).toBe(0);
  });
  it('reprend un onglet là où il était', () => {
    let o = choisir(vide, 'merci', 0);
    o = choisir(o, 'attente', 40_000);
    o = choisir(o, 'merci', 50_000);
    expect(ecoule(o, 'merci', 60_000)).toBe(50_000);
  });
  it('ne compte plus en pause, et repart sans la compter', () => {
    let o = figer(choisir(vide, 'merci', 0), 30_000);
    expect(ecoule(o, 'merci', 500_000)).toBe(30_000);
    o = relancer(o, 500_000);
    expect(ecoule(o, 'merci', 510_000)).toBe(40_000);
  });
  it('rend le détail dans l’ordre et ignore un onglet effleuré', () => {
    let o = choisir(vide, cleBulletin('a'), 0);
    o = choisir(o, 'attente', 120_000);
    o = choisir(o, 'louange', 130_000);
    expect(detail(o, 230_000)).toEqual([{ cle: 'louange', secondes: 100 }, { cle: 'attente', secondes: 10 }, { cle: 'b:a', secondes: 120 }]);
    expect(momentsPries(o, 230_000)).toEqual({ louange: 100 });
  });
  it('reconnaît les clés', () => {
    expect(bulletinDe('b:xy')).toBe('xy');
    expect(bulletinDe('merci')).toBeNull();
    expect(estMoment('merci') && !estMoment('b:xy')).toBe(true);
  });
});
