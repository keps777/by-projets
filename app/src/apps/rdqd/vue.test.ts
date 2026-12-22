import { describe, expect, it } from 'vitest';
import { LIVRES } from '@core/bible.ts';
import { ETAGERES, annees, dureeLisible, finirCorrection, heuresLisibles, remplissage, suivis, versetsCouverts } from './vue.ts';
import { JALONS, hauteur, station, trace } from './chemin.ts';
import { ajouterPoint, type Bloc, type Rencontre } from './modele.ts';
import type { Projet } from './suite.ts';

const bloc = (l: number, c: number, de: number, a: number, points: string[] = []): Bloc =>
  ({ id: `b${l}.${c}.${de}`, l, c, de, a, cite: 'x', nb: 0, points: points.map((t, i) => ({ id: `p${l}${c}${de}-${i}`, g: 'point', cle: false, t })) });
const r = (jour: string, blocs: Bloc[], projet: string | null = null): Rencontre =>
  ({ id: jour + blocs.length, jour, debut: null, fin: null, secondes: 0, blocs, libre: '', priere: '', pas: '', pasJour: null, obeissance: null, projet, saisie: null, reprise: null, source: 'app' });

describe('affichage', () => {
  it('écrit les heures comme au cahier', () => {
    expect(heuresLisibles({ debut: 1307, fin: 1368, secondes: 3660 })).toBe('21 h 47 à 22 h 48 · 1 h 01');
    expect(heuresLisibles({ debut: null, fin: null, secondes: 2520 })).toBe('42 min');
    expect(heuresLisibles({ debut: null, fin: null, secondes: 0 })).toBe('');
    expect(dureeLisible(3600)).toBe('1 h 00');
  });
  it('range les 66 livres une fois chacun sur quatre étagères', () => {
    expect(ETAGERES.flat()).toEqual(LIVRES.map((_, i) => i));
    expect(ETAGERES.map((e) => LIVRES[e[0]].nom)).toEqual(['Genèse', 'Job', 'Matthieu', 'Hébreux']);
  });
  it('compte les versets couverts, et le chapitre entier d’un texte collé', () => {
    const rs = [r('2026-12-01', [bloc(43, 3, 6, 7), bloc(43, 3, 7, 9), bloc(43, 4, 1, 1)])];
    expect([...versetsCouverts(rs, 43, 3, 26)]).toEqual([6, 7, 8, 9]);
    expect(versetsCouverts([r('2026-12-01', [bloc(18, 23, 0, 0)])], 18, 23, 6).size).toBe(6);
  });
  it('cumule les chapitres année par année, sans compter deux fois', () => {
    const rs = [r('2024-05-01', [bloc(0, 1, 1, 1)]), r('2025-03-01', [bloc(0, 2, 1, 1)]), r('2026-01-01', [bloc(0, 1, 1, 1), bloc(43, 3, 1, 1)])];
    expect(annees(rs, '2026-12-22').map((a) => [a.annee, a.chapitres.size])).toEqual([['2024', 1], ['2025', 2], ['2026', 3]]);
    expect(annees([], '2026-12-22').map((a) => [a.annee, a.chapitres.size])).toEqual([['2026', 0]]);
    expect(remplissage(rs, '2026-12-22').get(0)).toEqual({ avant: 2, cette: 0 });
    expect(remplissage(rs, '2026-12-22').get(43)).toEqual({ avant: 0, cette: 1 });
  });
  it('sépare les projets en cours des projets terminés', () => {
    const p = (id: string, o: Partial<Projet>): Projet => ({ id, genre: 'theme', nom: id, livre: null, rythme: 1, cree: '2026-12-01', suspendu: false, ...o });
    const s = suivis([p('grace', {}), p('actes', { genre: 'livre', livre: 43 })], [r('2026-12-15', [], 'grace')], '2026-12-22');
    expect(s.enCours.map((x) => x.p.id)).toEqual(['actes']);
    expect(s.termines.map((x) => [x.p.id, x.finiLe])).toEqual([['grace', '2026-12-15']]);
  });
});

describe('correction d’une page', () => {
  it('retire les points vidés, mais garde un passage collé qui n’en avait pas', () => {
    const colle = bloc(42, 3, 16, 16);
    const vide = { ...bloc(43, 3, 6, 6), points: [{ id: 'z', g: 'point' as const, cle: false, t: '  ' }] };
    expect(finirCorrection([colle, vide], new Set([colle.id])).map((b) => b.id)).toEqual([colle.id]);
  });
  it('garde le point clé posé pendant la frappe', () => {
    expect(ajouterPoint([bloc(43, 3, 6, 6)], 'b43.3.6', 'Lève-toi', 'point', 'x', true)[0].points[0].cle).toBe(true);
  });
});

describe('le chemin', () => {
  it('serpente par rangs de sept', () => {
    expect(station(1, 28)).toEqual({ x: 32, y: 46 });
    expect(station(8, 28)).toEqual({ x: station(7, 28).x, y: 148 });
    expect(trace(3, 28)).toBe('M32 46H86.6H141.2');
    expect(trace(8, 28)).toContain('C');
    expect(hauteur(28)).toBe(410);
    expect(hauteur(150)).toBeLessThan(1700);
  });
  it('ne pose de repères que sur des chapitres qui existent', () => {
    for (const [l, j] of Object.entries(JALONS)) for (const c of Object.keys(j)) expect(Number(c)).toBeLessThanOrEqual(LIVRES[Number(l)].chapitres);
  });
});
