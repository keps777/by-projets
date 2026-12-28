import { describe, expect, it } from 'vitest';
import { basculer, composer, dernierAvant, faitsDu, joursComplets, lireSujets, remplacer } from './bulletins.ts';
import type { Bulletin } from './modele.ts';

const bulletin = (textes: string[]): Bulletin => ({ id: 'b', titre: 'B', cree: '2026-12-01', sujets: textes.map((texte, i) => ({ id: `s${i}`, texte })), faits: {} });
let n = 0;
const neuf = () => `n${++n}`;

describe('lire un bulletin collé', () => {
  it('reconnaît les numéros, le titre et les lignes de suite', () => {
    const r = lireSujets('*Sujets de la semaine*\n1. Le réveil\n2) L’église :\n- les anciens\n- les jeunes\n\n3 - Les âmes\nMatthieu 9:38');
    expect(r.titre).toBe('Sujets de la semaine');
    expect(r.sujets).toEqual(['Le réveil', 'L’église :\n- les anciens\n- les jeunes', 'Les âmes\nMatthieu 9:38']);
  });
  it('reconnaît les puces', () => {
    expect(lireSujets('• La paix\n- Le travail\n-La santé\n🔹 La famille').sujets).toEqual(['La paix', 'Le travail', 'La santé', 'La famille']);
  });
  it('prend chaque ligne quand il n’y a aucune marque', () => {
    expect(lireSujets('La paix\n\nLe travail\n  La santé ')).toEqual({ titre: '', sujets: ['La paix', 'Le travail', 'La santé'] });
  });
  it('ne prend ni une date ni une référence pour un numéro', () => {
    expect(lireSujets('1 Jean 1:9 à méditer\n12.12 conférence').sujets).toEqual(['1 Jean 1:9 à méditer', '12.12 conférence']);
  });
  it('lit vingt sujets', () => {
    expect(lireSujets(Array.from({ length: 20 }, (_, i) => `${i + 1}. Sujet ${i + 1}`).join('\n')).sujets).toHaveLength(20);
  });
  it('relit ce qu’il a écrit', () => {
    const b = bulletin(['Un\nsuite', 'Deux']);
    expect(lireSujets(composer(b.sujets)).sujets).toEqual(['Un\nsuite', 'Deux']);
    expect(lireSujets(composer(bulletin(['Seul\nsuite']).sujets)).sujets).toEqual(['Seul\nsuite']);
  });
});

describe('cocher et modifier', () => {
  it('coche pour un jour, sans toucher aux autres', () => {
    let b = basculer(bulletin(['A', 'B']), 's0', '2026-12-27');
    b = basculer(b, 's0', '2026-12-28');
    b = basculer(b, 's1', '2026-12-28');
    expect(faitsDu(b, '2026-12-28')).toEqual(['s0', 's1']);
    expect(dernierAvant(b, '2026-12-28')).toEqual({ jour: '2026-12-27', n: 1 });
    expect(joursComplets(b)).toBe(1);
    b = basculer(basculer(b, 's0', '2026-12-28'), 's1', '2026-12-28');
    expect(b.faits).toEqual({ '2026-12-27': ['s0'] });
  });
  it('garde les coches des sujets inchangés ou corrigés sur place', () => {
    const b = basculer(basculer(bulletin(['A', 'B', 'C']), 's0', '2026-12-28'), 's2', '2026-12-28');
    const corrige = remplacer(b, ['A', 'B corrigé', 'C'], neuf);
    expect(corrige.sujets.map((s) => s.id)).toEqual(['s0', 's1', 's2']);
    const reordonne = remplacer(b, ['C', 'Nouveau', 'D', 'A'], neuf);
    expect(faitsDu(reordonne, '2026-12-28')).toEqual(['s0', 's2']);
    expect(reordonne.sujets[1].id).not.toBe('s1');
    expect(faitsDu(remplacer(b, ['B'], neuf), '2026-12-28')).toEqual([]);
  });
});
