import { describe, expect, it } from 'vitest';
import { blocTenus, etatPoint, historique, joursARattraper, joursTenus, messageGroupe, metriquesDeSaisie, nomDestinataire, selectionEffective, serie } from './logique.ts';

const presets = [{ nom: 'Groupe · 2', points: ['a', 'b'] }, { nom: 'Mentor · 3', points: ['a', 'b', 'c'] }];

describe('destinataire', () => {
  it('reprend le choix mémorisé, sinon le premier préréglage, sinon tous', () => {
    expect(selectionEffective(['c'], presets, ['a', 'b', 'c'])).toEqual(['c']);
    expect(selectionEffective(null, presets, ['a', 'b', 'c'])).toEqual(['a', 'b']);
    expect(selectionEffective(['disparu'], presets, ['a', 'b', 'c'])).toEqual(['a', 'b']);
    expect(selectionEffective([], presets, ['a', 'b', 'c'])).toEqual([]);
    expect(selectionEffective(null, [], ['a'])).toEqual(['a']);
  });
  it('nomme le préréglage exact, sinon le nombre de points', () => {
    expect(nomDestinataire(presets, ['b', 'a'], ['a', 'b', 'c'])).toBe('Groupe · 2');
    expect(nomDestinataire(presets, ['c'], ['a', 'b', 'c'])).toBe('1 point');
  });
});

describe('rattrapage', () => {
  it('rend les jours non envoyés des 14 derniers jours, sans aujourd’hui', () => {
    const j = joursARattraper('2026-12-22', '2026-01-01', new Set(['2026-12-21', '2026-12-19']));
    expect(j).toHaveLength(12);
    expect(j[0]).toBe('2026-12-20');
    expect(j.at(-1)).toBe('2026-12-08');
  });
  it('ne remonte pas avant le premier jour', () => {
    expect(joursARattraper('2026-12-22', '2026-12-20', new Set())).toEqual(['2026-12-21', '2026-12-20']);
    expect(joursARattraper('2026-12-22', '2026-12-22', new Set())).toEqual([]);
  });
  it('groupe les textes du plus ancien au plus récent', () => {
    expect(messageGroupe([{ jour: '2026-12-21', texte: 'B' }, { jour: '2026-12-20', texte: 'A' }])).toBe('A\n\n\nB');
  });
});

describe('jours tenus et série', () => {
  it('état d’un point', () => {
    expect([etatPoint(1.2), etatPoint(0.5), etatPoint(0), etatPoint(null)]).toEqual(['tenu', 'commence', 'rien', 'libre']);
  });
  it('compte les jours tenus parmi les jours comptés', () => {
    expect(joursTenus([1, 0, 2, null])).toEqual({ tenus: 2, comptes: 3 });
  });
  it('la journée en cours ne casse pas la série', () => {
    const tenus = new Set(['2026-12-19', '2026-12-20', '2026-12-21']);
    const tenu = (j: string) => tenus.has(j);
    expect(serie(tenu, '2026-12-22', '2026-01-01', true)).toBe(3);
    expect(serie(tenu, '2026-12-22', '2026-01-01', false)).toBe(0);
    expect(serie(tenu, '2026-12-21', '2026-12-20')).toBe(2);
  });
  it('écrit le bloc facultatif, sans les points non comptés', () => {
    expect(blocTenus([{ code: 'PA', tenus: 3, comptes: 7, serie: 2 }, { code: 'X', tenus: 0, comptes: 0, serie: 0 }])).toBe('*Jours tenus*\n• PA : 3/7 · série 2');
    expect(blocTenus([])).toBe('');
  });
});

describe('saisie et historique', () => {
  it('ajoute les pages des livres actifs aux mesures du point', () => {
    const l = { id: 'x', titre: 'Le chemin de la vie', auteur: 'ZTF', total: 124, depart: 0, actif: true };
    expect(metriquesDeSaisie([], [l, { ...l, id: 'y', actif: false }]).map((m) => m.nom)).toEqual(['Pages · Le chemin de la vie']);
  });
  it('réunit les envois d’ici et ceux des Rapports, du plus récent au plus ancien', () => {
    const fiche = (debut: string, le: string) => ({ vue: 'jour' as const, debut, envois: [{ le, destinataire: 'Mentor', texte: 't' }] });
    const h = historique(
      [{ jour: '2026-12-20', envoye_a: '2026-12-20T23:00:00.000Z' }, { jour: '2026-12-21', envoye_a: '2026-12-22T08:00:00.000Z' }, { jour: '2026-12-19', envoye_a: null }],
      [fiche('2026-12-20', '2026-12-20T23:00:00.500Z'), fiche('2026-12-21', '2026-12-21T23:00:00.000Z'), { vue: 'semaine', debut: '2026-12-14', envois: [{ le: '2026-12-20T20:00:00Z', destinataire: 'Groupe', texte: 's' }] }]
    );
    expect(h.map((e) => [e.cle, e.destinataire])).toEqual([['jour:2026-12-21', null], ['jour:2026-12-20', 'Mentor'], ['semaine:2026-12-14', 'Groupe']]);
  });
});
