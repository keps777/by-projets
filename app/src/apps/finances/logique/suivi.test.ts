import { describe, expect, it } from 'vitest';
import { cellule, versCsv } from './csv.ts';
import { entree, erreurEtape, preparer, saisieVide } from './demarrage.ts';
import { donnePour, enAttente, resteADonner } from './donner.ts';
import { bilanDuMois, filtrer, moisApres, moisAvant } from './mois.ts';
import type { Depense, Don, Paie, Revenu } from './types.ts';

const dep = (jour: string, cents: number, env: string | null, libelle = ''): Depense => ({ id: jour + cents, jour, cents, env, libelle, ts: 1 });
const env = [{ id: 'n', nom: 'Nourriture', parPaie: 1, ordre: 1 }];
const paie: Paie = { jour: '2026-12-04', validee: true, montant: 100000, dime: 10000, offrande: 2000, charges: 0, objectifs: {}, enveloppes: {} };
const revenu: Revenu = { id: 'r', jour: '2026-12-10', cents: 5000, libelle: 'Cadeau', env: null, objectif: null, dime: 500 };
const don = (type: Don['type'], cents: number, p: string | null, extra: Partial<Don> = {}): Don => ({ id: type + cents, type, paie: p, jour: '2026-12-06', cents, libelle: '', ...extra });

describe('premier lancement', () => {
  it('distingue une paie du jour d’une période déjà entamée', () => {
    expect(entree('2027-01-01', '2026-12-23')).toEqual({ premiere: '2027-01-01', entamee: '2026-12-18' });
    expect(entree('2026-12-23', '2026-12-23')).toEqual({ premiere: '2026-12-23', entamee: null });
    expect(entree('2026-12-09', '2026-12-23')).toEqual({ premiere: '2026-12-23', entamee: null });
  });
});

describe('donner', () => {
  it('ne redemande que ce qui manque', () => {
    expect(resteADonner(10000, donnePour([don('dime', 8000, '2026-12-04')], 'dime', '2026-12-04'))).toBe(2000);
    expect(resteADonner(10000, 12000)).toBe(0);
  });
  it('liste les dîmes en attente des paies confirmées et des autres revenus', () => {
    const paies = new Map([[paie.jour, paie], ['2026-12-18', { ...paie, jour: '2026-12-18' }]]);
    const l = enAttente(paies, [revenu], [don('dime', 10000, '2026-12-04')], '2026-12-18');
    expect(l.map((x) => [x.cle, x.reste])).toEqual([['offrande-2026-12-04', 2000], ['dime-rev-r', 500]]);
    expect(enAttente(new Map(), [revenu], [don('dime', 500, null, { revenu: 'r' })], null)).toEqual([]);
    expect(enAttente(new Map([[paie.jour, { ...paie, validee: false }]]), [], [], null)).toEqual([]);
  });
});

describe('mois et recherche', () => {
  const depenses = [dep('2026-12-05', 1250, 'n', 'Épicerie'), dep('2026-11-05', 1000, 'n'), dep('2026-12-07', 300, 'x', 'Café')];
  it('compare avec le mois précédent', () => {
    const b = bilanDuMois('2026-12', { depenses, dons: [don('dime', 10000, null)], versements: [], revenus: [revenu], enveloppes: env });
    expect(b.depenses).toMatchObject({ avant: 1000, apres: 1550 });
    expect(b.enveloppes).toEqual([{ id: 'n', nom: 'Nourriture', avant: 1000, apres: 1250 }, { id: '', nom: 'Sans enveloppe', avant: 0, apres: 300 }]);
    expect(b.donne.apres).toBe(10000);
    expect(b.revenus.apres).toBe(5000);
    expect([moisAvant('2027-01'), moisApres('2026-12'), moisAvant('2026-03')]).toEqual(['2026-12', '2027-01', '2026-02']);
  });
  it('cherche sans accents, par montant, enveloppe ou mois', () => {
    const noms = new Map([['n', 'Nourriture']]);
    const f = (texte: string, e: string | null = null, mois = '') => filtrer(depenses, { texte, env: e, mois }, noms).map((d) => d.cents);
    expect(f('epicerie')).toEqual([1250]);
    expect(f('12,50')).toEqual([1250]);
    expect(f('nourri')).toEqual([1250, 1000]);
    expect(f('', 'n', '2026-11')).toEqual([1000]);
    expect(f('sans env')).toEqual([300]);
  });
});

describe('export', () => {
  it('écrit une ligne par mouvement, sans formule exécutable', () => {
    expect(cellule('=1+1')).toBe("'=1+1");
    expect(cellule('a;"b"')).toBe('"a;""b"""');
    const csv = versCsv({ depenses: [dep('2026-12-05', 1205, 'n', 'Pain; lait')], revenus: [revenu], dons: [don('dime', 500, null)], versements: [{ id: 'v', objectif: 'o', jour: '2026-12-01', cents: -700 }], paies: new Map([[paie.jour, paie]]), enveloppes: env, objectifs: [] });
    expect(csv.split('\r\n')).toEqual([
      'Date;Type;Libellé;Catégorie;Montant', '2026-12-01;Retrait;;;-7,00', '2026-12-04;Paie;;;1000,00', '2026-12-05;Dépense;"Pain; lait";Nourriture;12,05',
      '2026-12-06;Dîme;;;5,00', '2026-12-10;Autre revenu;Cadeau;;50,00', ''
    ]);
  });
});

describe('réponses du démarrage', () => {
  let n = 0;
  const vide = saisieVide('2026-12-23', () => `i${n++}`);
  it('propose juin 2028 et aucun montant', () => {
    expect(vide.objectifs.map((o) => [o.genre, o.echeance, o.cible])).toEqual([['maison', '2028-06', ''], ['mariage', '2028-06', ''], ['urgence', '2028-06', '']]);
    expect(erreurEtape(vide, 0)).toContain('montant');
    expect(preparer(vide, '2026-12-23')).toMatchObject({ factures: [], objectifs: [], enveloppes: [], dons: [] });
  });
  it('ne crée que ce qui a un montant, et repère la période entamée', () => {
    const s = { ...vide, paie: '2 000', date: '2027-01-01', offrande: '40', dejaDonne: true, vivre: '150', enveloppes: [{ id: 'a', nom: 'Libre', montant: '100' }, { id: 'b', nom: 'Vide', montant: '' }] };
    s.objectifs = vide.objectifs.map((o, i) => (i ? o : { ...o, cible: '30000' }));
    const p = preparer(s, '2026-12-23');
    expect(p).toMatchObject({ premiere: '2027-01-01', entamee: '2026-12-18' });
    expect(p.reglages).toMatchObject({ paie: 200000, dimePct: 10, offrande: 4000, depart: { paie: '2026-12-18', jour: '2026-12-23', vivre: 15000 } });
    expect(p.objectifs.map((o) => o.cible)).toEqual([3000000]);
    expect(p.enveloppes.map((e) => e.id)).toEqual(['a']);
    expect(p.dons.map((d) => [d.id, d.cents])).toEqual([['dime-2026-12-18', 20000], ['offrande-2026-12-18', 4000]]);
    expect(preparer({ ...s, date: '2026-12-23' }, '2026-12-23').reglages.depart).toBeNull();
  });
  it('refuse les montants illisibles', () => {
    expect(erreurEtape({ ...vide, dime: '120' }, 1)).not.toBe('');
    expect(erreurEtape({ ...vide, enveloppes: [{ id: 'a', nom: 'X', montant: 'abc' }] }, 4)).not.toBe('');
  });
});
