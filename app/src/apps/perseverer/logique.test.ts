import { describe, expect, it } from 'vitest';
import { avecNouvelle, derniereNouvelle, etatDe, etats, phrase, sansNouvelle } from './logique.ts';
import { oublier } from './menage.ts';
import { duree, heureMots, long } from './dates.ts';
import type { Frere, Note } from './modele.ts';

const AUJ = '2026-12-24';
const f = (id: string, p: Partial<Frere> = {}): Frere => ({ id, prenom: id, tel: '', rythme: 21, ajoute: '2026-11-01', nouvelles: [], ...p });
const n = (p: Partial<Note>): Note => ({ id: 'n', rencontre: null, jour: AUJ, titre: 'T', lieu: '', presents: [], recu: '', donne: '', prier: '', ...p });

describe('nouvelles', () => {
  it('prend la plus récente entre les dates notées et les présences, jamais dans le futur', () => {
    const a = f('a', { nouvelles: ['2026-12-01', '2027-01-01'] });
    expect(derniereNouvelle(a, [n({ jour: '2026-12-10', presents: ['a'] }), n({ jour: '2026-12-20', presents: ['b'] })], AUJ)).toBe('2026-12-10');
    expect(derniereNouvelle(f('c'), [], AUJ)).toBeNull();
  });
  it('met à l’écart au bout du rythme choisi', () => {
    expect(etatDe(f('a', { nouvelles: ['2026-12-04'] }), [], AUJ)).toMatchObject({ jours: 20, ecart: false });
    expect(etatDe(f('a', { nouvelles: ['2026-12-03'] }), [], AUJ)).toMatchObject({ jours: 21, ecart: true });
    expect(etatDe(f('a', { nouvelles: ['2026-12-03'], rythme: 60 }), [], AUJ).ecart).toBe(false);
  });
  it('sans aucune nouvelle, compte depuis l’ajout', () => {
    expect(etatDe(f('a', { ajoute: AUJ }), [], AUJ)).toMatchObject({ derniere: null, jours: 0, ecart: false });
    expect(etatDe(f('a'), [], AUJ)).toMatchObject({ derniere: null, ecart: true });
  });
  it('classe du plus en retard au plus récemment vu', () => {
    const l = etats([f('vu', { nouvelles: [AUJ] }), f('mois', { nouvelles: ['2026-10-24'], rythme: 60 }), f('tard', { nouvelles: ['2026-12-01'], rythme: 7 })], [], AUJ);
    expect(l.map((e) => e.frere.id)).toEqual(['tard', 'mois', 'vu']);
  });
  it('dit les choses en mots', () => {
    const p = (x: Partial<Frere>) => phrase(etatDe(f('a', x), [], AUJ));
    expect(p({ nouvelles: [AUJ] })).toBe('Des nouvelles aujourd’hui');
    expect(p({ nouvelles: ['2026-12-23'] })).toBe('Des nouvelles hier');
    expect(p({ nouvelles: ['2026-12-19'] })).toBe('Des nouvelles il y a 5 jours');
    expect(p({ nouvelles: ['2026-12-03'] })).toBe('Pas de nouvelles depuis 3 semaines');
    expect(p({ ajoute: AUJ })).toBe('Pas encore de nouvelles notées');
    expect(p({ ajoute: '2026-09-24' })).toBe('Pas de nouvelles notées depuis 3 mois');
    expect(duree(1)).toBe('1 jour');
    expect(duree(400)).toBe('1 an');
  });
  it('ajoute une date une seule fois et la retire', () => {
    const a = avecNouvelle(avecNouvelle(f('a'), AUJ), AUJ);
    expect(a.nouvelles).toEqual([AUJ]);
    expect(sansNouvelle(a, AUJ).nouvelles).toEqual([]);
  });
});

describe('retirer quelqu’un', () => {
  it('retire sa présence et ses gestes, garde les notes', () => {
    const d = { freres: [], rencontres: [], notes: [n({ presents: ['a', 'b'], recu: 'x' }), n({ id: 'm', presents: ['b'] })],
      gestes: [{ id: 'g', type: 'porter' as const, frere: 'a', semaine: AUJ, quoi: 'q', detail: '', fait: null }] };
    const r = oublier(d, 'a');
    expect(r.notes).toEqual([n({ presents: ['b'], recu: 'x' })]);
    expect(r.gestes).toEqual(['g']);
  });
});

describe('dates en mots', () => {
  it('écrit le jour et l’heure', () => {
    expect(long(AUJ, AUJ)).toBe('Jeudi 24 décembre');
    expect(long('2027-01-01', AUJ)).toBe('Vendredi 1er janvier 2027');
    expect(heureMots('18:30')).toBe('18 h 30');
    expect(heureMots('07:00')).toBe('7 h');
    expect(heureMots('')).toBe('');
  });
});
