import { describe, expect, it } from 'vitest';
import { nouvelleNote, relue } from './memoire.ts';
import { ageDit, casesDuLivre, defiEnVedette, filsDe, ordinal, pagesParJour, semaineDuProjet, semainesLues } from './vues.ts';
import { arc, dosDe, lignesDeTitre, tirets } from './formes.ts';

describe('le livre page par page', () => {
  it('une case par page, la prochaine est « ici »', () => {
    const c = casesDuLivre(10, 4, [2, 2, 9]);
    expect(c.map((x) => x.etat).join(',')).toBe('lue,lue,lue,lue,ici,avenir,avenir,avenir,avenir,avenir');
    expect(c[1].notees).toBe(2);
  });
  it('regroupe les gros livres', () => {
    const c = casesDuLivre(300, 0, [300]);
    expect(c.length).toBe(60);
    expect(c[0]).toMatchObject({ de: 1, a: 5, etat: 'ici' });
    expect(c.at(-1)).toMatchObject({ de: 296, a: 300, notees: 1 });
  });
  it('rien sans total', () => expect(casesDuLivre(0, 3, [])).toEqual([]));
});

describe('jours et semaines', () => {
  it('pages des quatorze derniers jours', () => {
    const s = [{ id: 'a', jour: '2026-12-22', cree: '', temps: 0, livres: { x: 7 }, pages: 0 }, { id: 'b', jour: '2026-12-09', cree: '', temps: 0, livres: { x: 2 }, pages: 0 }];
    const p = pagesParJour('x', s, '2026-12-22');
    expect(p.length).toBe(14);
    expect([p[0], p[13]]).toEqual([2, 7]);
  });
  it('52 semaines, la dernière est la semaine en cours', () => {
    const s = semainesLues(new Set(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-14']), '2026-12-22');
    expect(s.length).toBe(52);
    expect(s.slice(-3).map((x) => x.etat)).toEqual(['pleine', 'entamee', 'ici']);
  });
  it('âge et rang', () => {
    expect(ageDit('2026-12-15', '2026-12-22')).toBe('il y a 7 jours');
    expect(ageDit('2026-12-21', '2026-12-22')).toBe('hier');
    expect([ordinal(1), ordinal(15)]).toEqual(['1er', '15ᵉ']);
  });
});

describe('fils', () => {
  it('compte les notes et les livres', () => {
    expect(filsDe([{ fil: 'Prière', livre: 'a' }, { fil: 'Prière', livre: 'b' }, { fil: 'Foi', livre: 'a' }, { livre: 'a' }]))
      .toEqual([{ nom: 'Prière', notes: 2, livres: 2 }, { nom: 'Foi', notes: 1, livres: 1 }]);
  });
  it('une note sans fil garde sa forme d’avant ; la relecture conserve le fil', () => {
    expect('fil' in nouvelleNote({ livre: null, type: 'idee', texte: 'x' }, '2026-12-22')).toBe(false);
    const n = nouvelleNote({ livre: null, type: 'idee', texte: 'x', fil: ' Foi ' }, '2026-12-22');
    expect(relue(n, true, '2026-12-23').fil).toBe('Foi');
  });
});

describe('projets', () => {
  const p = (semaines: number, n: number) => ({ titre: '', but: '', semaines, debut: '2026-12-01', livres: Array(n).fill(null) });
  const c = (etat: 'fait' | 'courant') => [{ i: 0, debut: '', fin: '', ref: null, etat }];
  it('le défi est le rythme le plus serré, inachevé', () => {
    const a = { p: p(2, 3), c: c('courant') }, b = { p: p(1, 24), c: c('courant') }, f = { p: p(1, 50), c: c('fait') };
    expect(defiEnVedette([a, b, f])).toBe(b);
    expect(defiEnVedette([f])).toBeNull();
  });
  it('semaine en cours', () => {
    expect(semaineDuProjet(p(1, 24), '2026-12-29')).toEqual({ n: 5, sur: 24 });
    expect(semaineDuProjet(p(1, 24), '2026-11-01').n).toBe(0);
  });
});

describe('formes', () => {
  it('coupe le titre', () => {
    expect(lignesDeTitre('Un mariage réussi', 12, 3)).toEqual(['Un mariage', 'réussi']);
    const l = lignesDeTitre('Un mariage réussi, chef d’œuvre du mari et de l’épouse', 11, 3);
    expect(l.length).toBe(3);
    expect(l[2].endsWith('…')).toBe(true);
    expect(lignesDeTitre('Anticonstitutionnellement', 10, 4).every((x) => x.length <= 10)).toBe(true);
  });
  it('dos stable et borné', () => {
    expect(dosDe('A', 50)).toEqual(dosDe('A', 50));
    expect(dosDe('A', 2000).l).toBe(60);
  });
  it('cadran : part du but, ou minute par minute', () => {
    const t = tirets(600, 20);
    expect(t.filter((x) => x.etat === 'fait').length).toBe(30);
    expect(tirets(180, 0).filter((x) => x.etat === 'fait').length).toBe(3);
    expect(tirets(9999, 1).filter((x) => x.etat === 'ici').length).toBe(1);
  });
  it('arc de la roue', () => expect(arc(0, 150, 100, 0)).toBe('M150.0 50.0A100 100 0 0 1 150.0 250.0'));
});
