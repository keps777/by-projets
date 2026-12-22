import { describe, expect, it } from 'vitest';
import { evenements, projection } from './calendrier.ts';
import { historique, lePoint, net, titreDuPoint, variationDuMois } from './etat.ts';
import { periodeDe } from './paie.ts';
import { idVersement } from './repartition.ts';
import type { Paie, Reglages, Solde } from './types.ts';

const r: Reglages = { ref: '2027-01-01', paie: 240000, dimePct: 10, offrande: 6000 };
const facture = { id: 'f', nom: 'Tél', cents: 4500, rythme: 'mois' as const, debut: '2026-12-28' };

describe('ce qui arrive', () => {
  const l = evenements(r, new Map(), [facture], new Set(), [{ id: 'x', type: 'offrande', paie: '2026-12-18', jour: '2026-12-20', cents: 6000, libelle: '' }], '2026-12-21', '2027-01-17');
  it('range paies, factures et dons', () => {
    expect(l.map((e) => `${e.jour} ${e.type} ${e.cents}`)).toEqual([
      '2026-12-28 facture -4500', '2027-01-01 paie 240000', '2027-01-03 dime -24000', '2027-01-03 offrande -6000',
      '2027-01-15 paie 240000', '2027-01-17 dime -24000', '2027-01-17 offrande -6000'
    ]);
    expect(evenements(null, new Map(), [facture], new Set(), [], '2026-12-21', '2027-01-17')).toHaveLength(1);
  });
  it('prévoit le solde et son point le plus bas', () => {
    const { points, plusBas } = projection(50000, l, '2026-12-22', '2027-01-03', () => 1000);
    expect(plusBas).toEqual({ jour: '2026-12-31', cents: 50000 - 4500 - 9000 });
    expect(points.at(-1)!.cents).toBe(50000 - 4500 + 240000 - 30000 - 12000);
  });
});

describe('mon état et le point', () => {
  const soldes: Solde[] = [
    { jour: '2026-11-30', courant: 100000, objectifs: 50000, dettes: [{ id: 'd', nom: 'Prêt', cents: 30000, avant: null }] },
    { jour: '2026-12-02', courant: 1, objectifs: 0, dettes: [] },
    { jour: '2026-12-20', courant: 200000, objectifs: 60000, dettes: [] }
  ];
  it('calcule la valeur nette, un relevé par mois, et la variation', () => {
    expect(net(100, 50, soldes[0].dettes)).toBe(150 - 30000);
    expect(historique(soldes)).toEqual([{ mois: '2026-11', net: 120000 }, { mois: '2026-12', net: 260000 }]);
    expect(variationDuMois(soldes, 260000, '2026-12-22')).toBe(140000);
    expect(variationDuMois([], 10, '2026-12-22')).toBeNull();
  });
  it('compare le prévu et le réel d’une paie', () => {
    const paie: Paie = { jour: '2026-12-18', validee: true, montant: 240000, dime: 24000, offrande: 0, charges: 0, objectifs: { m: 1000 }, enveloppes: { n: 22000 } };
    const lignes = lePoint(paie, periodeDe('2026-12-18', '2026-12-18'), [{ id: 'n', nom: 'Nourriture', parPaie: 1, ordre: 1 }],
      [{ id: '1', jour: '2026-12-19', cents: 24300, env: 'n', libelle: '', ts: 1 }],
      [{ id: 'd', type: 'dime', paie: '2026-12-18', jour: '2026-12-20', cents: 24000, libelle: '' }],
      [{ id: idVersement('2026-12-18', 'm'), objectif: 'm', jour: '2026-12-18', cents: 1000 }]);
    expect(lignes.map((x) => [x.nom, x.prevu, x.reel])).toEqual([['Dîme', 24000, 24000], ['Objectifs', 1000, 1000], ['Nourriture', 22000, 24300]]);
    expect(titreDuPoint(lignes)).toBe('Donner et épargner : tenus.');
    expect(titreDuPoint([{ sorte: 'dime', id: 'd', nom: 'Dîme', prevu: 5, reel: 0 }])).toBe('Épargner : tenu.');
  });
});
