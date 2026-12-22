import { describe, expect, it } from 'vitest';
import { bilan, puisJe, raccourcis, retardJours } from './budget.ts';
import { periodeDe } from './paie.ts';
import type { Depense, Enveloppe, Paie } from './types.ts';

const env: Enveloppe[] = [{ id: 'n', nom: 'N', parPaie: 22000, ordre: 1 }, { id: 'l', nom: 'L', parPaie: 22900, ordre: 2 }];
const dep = (jour: string, cents: number, e: string | null = 'n', libelle = '', ts = 1): Depense => ({ id: jour + cents, jour, cents, env: e, libelle, ts });
const periode = periodeDe('2026-12-18', '2026-12-22');

describe('tu peux dépenser', () => {
  const depenses = [dep('2026-12-18', 4100), dep('2026-12-19', 2200), dep('2026-12-20', 2800), dep('2026-12-21', 1300), dep('2026-12-17', 99999)];
  it('partage le reste entre les jours qui restent, aujourd’hui compris', () => {
    const b = bilan(env, undefined, depenses, periode, '2026-12-22');
    expect(b).toMatchObject({ prevu: 44900, depense: 10400, reste: 34500, joursRestants: 10, parJour: 3450, disponible: 3450 });
    expect(b.jours.slice(0, 5)).toEqual([4100, 2200, 2800, 1300, 0]);
    expect(b.poches[0]).toMatchObject({ prevu: 22000, depense: 10400, reste: 11600 });
  });
  it('retire les dépenses du jour et peut passer sous zéro', () => {
    const b = bilan(env, undefined, [...depenses, dep('2026-12-22', 5000, null)], periode, '2026-12-22');
    expect(b.disponible).toBe(3450 - 5000);
    expect(b.depense).toBe(15400);
  });
  it('ne donne jamais un montant par jour négatif', () => {
    expect(bilan(env, undefined, [dep('2026-12-19', 90000)], periode, '2026-12-22').parJour).toBe(0);
  });
  it('suit la répartition validée de la paie', () => {
    const paie = { validee: true, enveloppes: { n: 10000 } } as unknown as Paie;
    expect(bilan(env, paie, [], periode, '2026-12-18').prevu).toBe(10000 + 22900);
  });

  it('répond à « Puis-je ? » par une addition', () => {
    const b = bilan(env, undefined, depenses, periode, '2026-12-22'); // N : 116 $, L : 229 $
    expect(puisJe(5000, 'l', b)).toMatchObject({ verdict: 'oui', surEnveloppe: 5000, surAutres: 0, manque: 0, parJourAvant: 3450, parJourApres: 2950 });
    expect(puisJe(30000, 'l', b)).toMatchObject({ verdict: 'serre', surEnveloppe: 22900, surAutres: 7100 });
    expect(puisJe(60000, 'l', b)).toMatchObject({ verdict: 'non', manque: 25500, parJourApres: 0 });
    expect(retardJours(25500, 88100)).toBe(5);
    expect(retardJours(0, 88100)).toBeNull();
    expect(retardJours(100, 0)).toBeNull();
  });
  it('propose les dépenses les plus répétées', () => {
    const l = [dep('2026-12-20', 375, 'n', 'Métro', 1), dep('2026-12-21', 375, 'l', 'métro', 2), dep('2026-12-22', 1400, 'n', 'Repas', 3), dep('2026-12-22', 100, 'n', '', 4)];
    expect(raccourcis(l)).toEqual([{ libelle: 'métro', cents: 375, env: 'l' }, { libelle: 'Repas', cents: 1400, env: 'n' }]);
  });
});
