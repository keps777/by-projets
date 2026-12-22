import { describe, expect, it } from 'vitest';
import { jourLong, moinsMois } from './dates.ts';
import { ressembleAUnNumero } from './garde.ts';
import { anneau, dateALancer, etatDe, parcours, reperes, trier } from './logique.ts';
import { boutonPreparer, titreAccueil, type Papier } from './modele.ts';

const p = (v: Partial<Papier>): Papier => ({ id: 'a', type: 'passeport', nom: 'Passeport', titulaire: '', echeance: '2027-06-14', original: '', delaiMois: 3, etapes: [], historique: [], ...v });

describe('dates', () => {
  it('recule de mois en mois, en restant dans le mois', () => {
    expect(moinsMois('2027-06-14', 3)).toBe('2027-03-14');
    expect(moinsMois('2027-05-31', 3)).toBe('2027-02-28');
    expect(moinsMois('2028-05-31', 3)).toBe('2028-02-29');
    expect(moinsMois('2027-01-15', 6)).toBe('2026-07-15');
    expect(jourLong('2027-03-01')).toBe('1er mars 2027');
  });
});

describe('états et ordre', () => {
  it('à venir, à lancer, expiré, sans échéance', () => {
    expect(dateALancer(p({}))).toBe('2027-03-14');
    expect(etatDe(p({}), '2027-03-13')).toBe('avenir');
    expect(etatDe(p({}), '2027-03-14')).toBe('alancer');
    expect(etatDe(p({}), '2027-06-14')).toBe('alancer');
    expect(etatDe(p({}), '2027-06-15')).toBe('expire');
    expect(etatDe(p({ echeance: null }), '2027-06-15')).toBe('sans');
  });
  it('les plus pressants d’abord, les papiers sans échéance à la fin', () => {
    const liste = [p({ id: 'sans', echeance: null }), p({ id: 'bail', echeance: '2027-05-31', delaiMois: 1 }), p({ id: 'pass' })];
    expect(trier(liste).map((x) => x.id)).toEqual(['pass', 'bail', 'sans']);
  });
});

describe('anneau, repères, parcours', () => {
  it('compte les jours selon l’état', () => {
    expect(anneau(p({}), '2026-12-22')).toMatchObject({ nombre: 82, legende: 'jours pour lancer le renouvellement' });
    expect(anneau(p({}), '2027-06-13')).toMatchObject({ nombre: 1, legende: 'jour avant l’expiration : lance le renouvellement' });
    expect(anneau(p({}), '2027-06-20')).toEqual({ nombre: 6, legende: 'jours depuis l’expiration', part: 1 });
    expect(anneau(p({ echeance: null }), '2027-06-20')).toBeNull();
    expect(anneau(p({ echeance: '2040-01-01' }), '2026-12-22')!.part).toBe(0);
  });
  it('pose les repères à 6, 3 et 1 mois', () => {
    expect(reperes('2027-06-14', '2026-12-22').map((r) => [r.jour, r.atteint])).toEqual([['2026-12-14', true], ['2027-03-14', false], ['2027-05-14', false]]);
  });
  it('range les dates et signale les retards', () => {
    const dates = parcours([p({ id: 'vieux', nom: 'Visa', echeance: '2026-12-01' }), p({ titulaire: 'Moi' }), p({ id: 's', echeance: null })], '2026-12-22');
    expect(dates.map((d) => [d.jour, d.texte, d.passee])).toEqual([
      ['2026-12-01', 'Visa : échéance passée', true],
      ['2027-03-14', 'Passeport · Moi à lancer', false],
      ['2027-06-14', 'Passeport · Moi expire', false]
    ]);
  });
});

describe('titres', () => {
  it('parle du type tant que le nom n’a pas changé', () => {
    expect(titreAccueil(p({}))).toBe('Ton passeport');
    expect(boutonPreparer(p({ type: 'identite', nom: 'Carte d’identité' }))).toBe('Préparer ma carte d’identité');
    expect(titreAccueil(p({ nom: 'Passeport de Léa' }))).toBe('Passeport de Léa');
    expect(boutonPreparer(p({ type: 'autre', nom: 'Autre' }))).toBe('Préparer ce renouvellement');
  });
});

describe('garde-fou des numéros', () => {
  it('refuse ce qui ressemble à un numéro', () => {
    for (const t of ['AB123456', 'no 123456789', 'TREM 1234 5678', '123-456-789', 'A1234-567890-12']) expect(ressembleAUnNumero(t), t).toBe(true);
  });
  it('laisse passer un endroit, une date, une année', () => {
    for (const t of ['Classeur bleu, tiroir 2', '1250 rue Guy, appartement 304', 'Déposé le 2027-03-14', 'Appel du 14/03/2027', 'Coffre, depuis 2017', 'Bureau H3B 2Y5']) expect(ressembleAUnNumero(t), t).toBe(false);
  });
});
