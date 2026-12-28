import { describe, expect, it } from 'vitest';
import type { Tout } from '../finances/depot.ts';
import type { Don, Paie, Reglages } from '../finances/logique/types.ts';
import { affecter, avancement, bilanAnnee, dus, montantVu, totalReste, trierEngagements, type Geste } from './logique.ts';
import type { Engagement } from './modele.ts';
import { repartir } from './rapport.ts';

const reglages: Reglages = { ref: '2026-12-25', paie: 200000, dimePct: 10, offrande: 5000 };
const tout = (x: Partial<Tout> = {}): Tout => ({ reglages: null, enveloppes: [], factures: [], payees: new Set(), objectifs: [], versements: [], depenses: [], paies: new Map(), dons: [], soldes: [], revenus: [], virements: [], ...x });
const paie = (jour: string, dime: number, offrande: number): Paie => ({ jour, validee: true, montant: dime * 10, dime, offrande, objectifs: {}, charges: 0, enveloppes: {} });
const geste = (x: Partial<Geste> = {}): Geste => ({ type: 'dime', cents: 20000, jour: '2026-12-28', libelle: '', pourPaie: true, ...x });
let n = 0;
const id = () => `libre-${++n}`;

describe('à donner', () => {
  it('rien sans paie ni revenu', () => expect(dus(tout(), '2026-12-28')).toEqual([]));
  it('la paie en cours, proposée comme dans Finances, et ce qui attend', () => {
    const l = dus(tout({ reglages, paies: new Map([['2026-12-11', paie('2026-12-11', 18000, 0)]]) }), '2026-12-28');
    expect(l.map((d) => [d.cle, d.reste, d.courante])).toEqual([['dime-2026-12-11', 18000, false], ['dime-2026-12-25', 20000, true], ['offrande-2026-12-25', 5000, true]]);
    expect(totalReste(l)).toBe(43000);
  });
  it('un don déjà noté dans Finances n’est plus demandé', () => {
    const dons: Don[] = [{ id: 'dime-2026-12-25', type: 'dime', paie: '2026-12-25', jour: '2026-12-27', cents: 20000, libelle: '' }];
    expect(totalReste(dus(tout({ reglages, dons }), '2026-12-28'))).toBe(5000);
  });
  it('la dîme d’un autre revenu attend aussi', () => {
    const revenus = [{ id: 'r', jour: '2026-12-20', cents: 30000, libelle: 'Cadeau', env: null, objectif: null, dime: 3000 }];
    expect(dus(tout({ revenus }), '2026-12-28')).toMatchObject([{ cle: 'dime-rev-r', nom: 'Dîme sur Cadeau', reste: 3000 }]);
  });
});

describe('affecter un don', () => {
  const t = tout({ reglages, paies: new Map([['2026-12-11', paie('2026-12-11', 18000, 0)]]) });
  const l = dus(t, '2026-12-28');
  it('acquitte du plus ancien au plus récent, avec les identifiants de Finances', () => {
    expect(affecter([], l, geste({ cents: 25000 }), id).map((d) => [d.id, d.cents])).toEqual([['dime-2026-12-11', 18000], ['dime-2026-12-25', 7000]]);
  });
  it('complète la fiche de la paie sans en créer une deuxième', () => {
    const dons: Don[] = [{ id: 'dime-2026-12-25', type: 'dime', paie: '2026-12-25', jour: '2026-12-26', cents: 5000, libelle: 'Église' }];
    const ecrits = affecter(dons, dus(tout({ reglages, dons }), '2026-12-28'), geste({ cents: 4000 }), id);
    expect(ecrits).toEqual([{ id: 'dime-2026-12-25', type: 'dime', paie: '2026-12-25', jour: '2026-12-28', cents: 9000, libelle: 'Église' }]);
  });
  it('le surplus reste sur la dernière paie', () => {
    expect(affecter([], l, geste({ cents: 40000 }), id).map((d) => d.cents)).toEqual([18000, 22000]);
  });
  it('décoché, sans rien de dû ou autre don : un don libre', () => {
    for (const g of [geste({ pourPaie: false }), geste({ type: 'autre' })]) {
      expect(affecter([], l, g, id)).toMatchObject([{ paie: null, cents: 20000, type: g.type }]);
    }
    expect(affecter([], [], geste(), id)).toMatchObject([{ paie: null, type: 'dime' }]);
  });
});

describe('rapport : ce qui est compté', () => {
  it('une fois, puis seulement la différence', () => {
    expect(repartir({}, 5000, '2026-12-21')).toEqual({ '2026-12-21': 5000 });
    expect(repartir({ '2026-12-21': 5000 }, 5000, '2026-12-21')).toEqual({ '2026-12-21': 5000 });
    expect(repartir({ '2026-12-21': 5000 }, 8000, '2026-12-28')).toEqual({ '2026-12-21': 5000, '2026-12-28': 3000 });
    expect(repartir({ '2026-12-21': 5000 }, 2000, '2026-12-28')).toEqual({ '2026-12-28': 2000 });
    expect(repartir({ '2026-12-21': 5000, '2026-12-28': 3000 }, 6000, '2026-12-28')).toEqual({ '2026-12-21': 5000, '2026-12-28': 1000 });
  });
});

describe('année et engagements', () => {
  const dons: Don[] = [
    { id: 'a', type: 'dime', paie: null, jour: '2026-01-05', cents: 1000, libelle: '' },
    { id: 'b', type: 'autre', paie: null, jour: '2026-12-05', cents: 2500, libelle: '' },
    { id: 'c', type: 'offrande', paie: null, jour: '2025-12-31', cents: 900, libelle: '' }
  ];
  const e: Engagement = { id: 'e', genre: 'promesse', titre: 'Toit', cible: 2000, echeance: null, priere: '', temoignage: '', cree: '2026-01-01', tenu: null };
  it('totalise l’année par genre et par mois', () => {
    const b = bilanAnnee(dons, '2026');
    expect([b.total, b.dime, b.offrande, b.autre, b.nombre, b.mois[0], b.mois[11]]).toEqual([3500, 1000, 0, 2500, 2, 1000, 2500]);
  });
  it('avance avec les dons liés, sans dépasser la barre', () => {
    expect(avancement(e, dons, { a: { engagement: 'e' } })).toEqual({ donne: 1000, reste: 1000, part: 0.5 });
    expect(avancement(e, dons, { b: { engagement: 'e' } })).toEqual({ donne: 2500, reste: 0, part: 1 });
    expect(avancement({ ...e, cible: null }, dons, {})).toEqual({ donne: 0, reste: null, part: null });
  });
  it('trie par échéance et met les tenus à part', () => {
    const l = trierEngagements([e, { ...e, id: 'f', echeance: '2027-01-01' }, { ...e, id: 'g', tenu: '2026-12-01' }]);
    expect([l.enCours.map((x) => x.id), l.tenus.map((x) => x.id)]).toEqual([['f', 'e'], ['g']]);
  });
  it('masque les montants tant qu’on ne les demande pas', () => {
    expect(montantVu(125000, false)).toBe('•••• $');
    expect(montantVu(1250, true)).toBe('12,50\u00a0$');
  });
});
