import { describe, expect, it } from 'vitest';
import { heureMots, proche } from './dates.ts';
import { durees, abscisse, avancement, moisDeLaFrise, multiplication, semaines } from './graphes.ts';
import { arbre, descendDe, enfantsDe, generation } from './lignee.ts';
import { aConfirmer, aVenir, basculerJour, engagementDe, franchir, leconSuivante, libellePas, reculer, suppression, tenus, faitsDepart } from './logique.ts';
import { lirePassage, versetsDe } from './passage.ts';
import type { Disciple, Donnees, Engagement, Lecon, Rencontre } from './modele.ts';

const d = (id: string, parent: string | null = null, depuis = '2026-10-01', pas = 0): Disciple => ({ id, prenom: id.toUpperCase(), parent, depuis, faits: faitsDepart(pas) });
const rv = (id: string, jour: string, faite = false, heure = '', lecon: string | null = null, disciple = 'a'): Rencontre => ({ id, disciple, jour, heure, lieu: '', lecon, faite, secondes: 0 });
const lecon = (id: string, pas: number): Lecon => ({ id, pas, titre: id, passage: '', minutes: 45, question: '' });
const eng: Engagement = { id: 'e', disciple: 'a', action: 'x', detail: '', rythme: '', debut: '2026-12-20', duree: 7, tenus: [], priere: '', mot: '', motFait: false };

describe('chemin', () => {
  it('franchit et recule, sans dépasser', () => {
    let x = d('a', null, '2026-10-01', 2);
    expect(libellePas(x)).toBe('3e pas · Prière');
    x = franchir(x, '2026-12-22');
    expect(x.faits).toEqual([null, null, '2026-12-22']);
    expect(reculer(x).faits).toHaveLength(2);
    expect(franchir(d('a', null, '2026-10-01', 6), '2026-12-22').faits).toHaveLength(6);
  });
  it('propose la leçon du pas en cours, puis les suivantes, puis celles restées en arrière', () => {
    const ls = [lecon('a1', 0), lecon('p1', 2), lecon('p2', 2), lecon('c1', 3)];
    expect(leconSuivante(ls, new Set(), 2)?.id).toBe('p1');
    expect(leconSuivante(ls, new Set(['p1', 'p2']), 2)?.id).toBe('c1');
    expect(leconSuivante(ls, new Set(['p1', 'p2', 'c1']), 2)?.id).toBe('a1');
    expect(leconSuivante([], new Set(), 0)).toBeNull();
  });
});

describe('rencontres et engagements', () => {
  it('sépare à venir et à confirmer', () => {
    const l = [rv('1', '2026-12-24'), rv('2', '2026-12-22', false, '18:30'), rv('3', '2026-12-22', false, '08:00'), rv('4', '2026-12-20'), rv('5', '2026-12-23', true)];
    expect(aVenir(l, '2026-12-22').map((r) => r.id)).toEqual(['3', '2', '1']);
    expect(aConfirmer(l, '2026-12-22').map((r) => r.id)).toEqual(['4']);
  });
  it('compte les jours tenus dans la période seulement', () => {
    let e = basculerJour(eng, '2026-12-21');
    e = basculerJour(basculerJour(e, '2026-12-22'), '2027-01-30');
    expect(tenus(e)).toBe(2);
    expect(tenus(basculerJour(e, '2026-12-21'))).toBe(1);
  });
  it('montre le pas en cours, puis le dernier fini depuis moins d’une semaine', () => {
    expect(engagementDe([eng], 'a', '2026-12-22')?.id).toBe('e');
    expect(engagementDe([eng], 'a', '2027-01-02')?.id).toBe('e');
    expect(engagementDe([eng], 'a', '2027-01-03')).toBeNull();
    expect(engagementDe([eng], 'b', '2026-12-22')).toBeNull();
  });
});

describe('lignée', () => {
  const ds = [d('s'), d('l'), d('n'), d('i', 'l'), d('m', 'n'), d('o', 'disparu')];
  it('range par génération', () => {
    expect(enfantsDe(ds, null).map((x) => x.id)).toEqual(['s', 'l', 'n', 'o']);
    expect(generation(ds, 'i')).toBe(2);
    expect(descendDe(ds, 'i', 'l')).toBe(true);
    expect(descendDe(ds, 'l', 'i')).toBe(false);
  });
  it('place chacun sous son accompagnateur, sans chevauchement', () => {
    const a = arbre(ds);
    expect(a.noeuds).toHaveLength(7);
    expect(a.generations).toBe(2);
    const x = (id: string) => a.noeuds.find((n) => n.id === id)!.x;
    expect(x('i')).toBe(x('l'));
    expect(new Set(['s', 'l', 'n', 'o'].map(x)).size).toBe(4);
    expect(arbre(Array.from({ length: 12 }, (_, i) => d(`x${i}`))).largeur).toBeGreaterThan(392);
  });
  it('supporte une boucle sans tourner en rond', () => {
    expect(arbre([d('a', 'b'), d('b', 'a')]).noeuds).toHaveLength(1);
  });
  it('en supprimant, rattache ses disciples à son accompagnateur et ôte ses fiches', () => {
    const donnees: Donnees = { disciples: ds, lecons: [], rencontres: [rv('r', '2026-12-22', false, '', null, 'l')], engagements: [], notes: [{ id: 'no', disciple: 'l', jour: '2026-12-22', texte: 't' }], projets: [] };
    const s = suppression(donnees, 'l');
    expect(s.etiquettes).toEqual(['p:l', 'rv:r', 'note:no']);
    expect(s.rattaches.map((x) => [x.id, x.parent])).toEqual([['i', null]]);
  });
});

describe('dessins et textes', () => {
  it('répartit la durée en quatre moments', () => expect(durees(45)).toEqual([600, 1200, 600, 300]));
  it('place les jours sur la frise', () => {
    const mois = moisDeLaFrise('2026-12-22');
    expect(mois).toEqual(['2026-12', '2027-01', '2027-02', '2027-03', '2027-04']);
    expect(abscisse(mois, '2026-11-01', 390)).toBe(0);
    expect(abscisse(mois, '2028-01-01', 390)).toBe(390);
    expect(abscisse(mois, '2027-01-16', 390)).toBe(117);
    expect(avancement({ id: 'p', nom: '', debut: '2026-12-01', fin: '2027-01-01', total: 8, faites: 3, detail: '' }, '2026-12-22')).toBeCloseTo(0.375);
  });
  it('dresse le calendrier du lundi au dimanche', () => {
    const s = semaines('2026-12');
    expect(s[0][1]).toBe('2026-12-01');
    expect(s.at(-1)![3]).toBe('2026-12-31');
  });
  it('compte la multiplication mois par mois', () => {
    const m = multiplication([d('a', null, '2025-05-01'), d('b', 'a', '2026-03-10')], '2026-04-02');
    expect(m[0]).toEqual({ miens: 1, leurs: 0 });
    expect(m[2]).toEqual({ miens: 1, leurs: 1 });
    expect(m[4]).toBeNull();
  });
  it('lit un passage', () => {
    expect(lirePassage('Jean 15:1-8')).toMatchObject({ chapitre: 15, de: 1, a: 8 });
    expect(lirePassage('Matthieu 6')).toMatchObject({ chapitre: 6, de: null });
    expect(lirePassage('1 Jean 2.3')).toMatchObject({ chapitre: 2, de: 3, a: 3 });
    expect(lirePassage('Jean 40')).toBeNull();
    expect(lirePassage('au hasard')).toBeNull();
    expect(versetsDe([['a', 'b', 'c']], { livre: 0, chapitre: 1, de: 2, a: 3 }).map((v) => v.n)).toEqual([2, 3]);
  });
  it('dit les jours et les heures', () => {
    expect(proche('2026-12-23', '2026-12-22')).toBe('Demain');
    expect(proche('2026-12-26', '2026-12-22')).toBe('Samedi');
    expect(proche('2027-01-09', '2026-12-22')).toBe('9 janvier 2027');
    expect(heureMots('18:30')).toBe('18 h 30');
    expect(heureMots('07:00')).toBe('7 h');
    expect(heureMots('')).toBe('');
  });
});
