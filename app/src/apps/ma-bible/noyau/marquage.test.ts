import { describe, expect, it } from 'vitest';
import { bornes, colorer, colorerMots, ecrire, fusionner, jetons, lire, noter, segments, vide } from './marquage.ts';
import { passages } from './liste.ts';

const T = 'Car Dieu a tant aimé le monde, qu’il a donné son Fils.';
const J = '2026-12-28';
let n = 0;
const id = () => `m${++n}`;
const mot = (de: string, k: string | null) => ({ v: 16, vs: 'lsg', c: 3, w: 16, d: T.indexOf(de), f: T.indexOf(de) + de.length, k });

describe('surlignages', () => {
  it('relit les anciens et les réécrit à l’identique', () => {
    const ancien = '{"16":"jaune","17":"vert"}';
    expect(lire(ancien).versets).toEqual({ 16: 'jaune', 17: 'vert' });
    expect(ecrire(lire(ancien))).toBe(ancien);
    expect(ecrire(vide())).toBeNull();
    expect(lire('pas du JSON')).toEqual(vide());
  });

  it('colore et efface des versets ; la note reste', () => {
    let e = colorer(vide(), [16, 17], 'bleu', J);
    e = noter(e, 16, ' Le cœur de l’Évangile ', J);
    e = colorerMots(e, mot('tant aimé', 'rose'), T, J, id);
    e = colorer(e, [16], null, J);
    expect(e.versets).toEqual({ 17: 'bleu' });
    expect(e.mots).toEqual([]);
    expect(e.notes[16]).toBe('Le cœur de l’Évangile');
    expect(lire(ecrire(e)).notes[16]).toBe('Le cœur de l’Évangile');
    expect(noter(e, 16, '', J).notes).toEqual({});
  });

  it('surligne des mots, coupe ce qui chevauche', () => {
    let e = colorerMots(vide(), mot('Dieu a tant aimé le monde', 'jaune'), T, J, id);
    e = colorerMots(e, mot('tant aimé', 'vert'), T, J, id);
    expect(e.mots.map((m) => [m.t, m.k])).toEqual([['Dieu a', 'jaune'], ['le monde', 'jaune'], ['tant aimé', 'vert']]);
    e = colorerMots(e, mot('a tant', null), T, J, id);
    expect(e.mots.map((m) => m.t)).toEqual(['Dieu', 'le monde', 'aimé']);
  });

  it('étend une sélection aux mots entiers, sans la ponctuation', () => {
    const b = bornes(T, T.indexOf('ieu'), T.indexOf('nt') + 1)!;
    expect(T.slice(...b)).toBe('Dieu a tant');
    expect(T.slice(...bornes(T, T.indexOf('monde'), T.indexOf('qu'))!)).toBe('monde');
    expect(bornes(T, T.indexOf(','), T.indexOf(',') + 2)).toBeNull();
    expect(jetons('Écoute : « Viens » !').map((j) => j.t)).toEqual(['Écoute : «', 'Viens » !']);
  });

  it('découpe le texte sans rien perdre', () => {
    const s = segments(T, [{ d: 4, f: 8, k: 'jaune' }, { d: 6, f: 14, k: 'vert' }]);
    expect(s.map((x) => x.t).join('')).toBe(T);
    expect(s.map((x) => x.k)).toEqual([null, 'jaune', 'vert', null]);
  });

  it('réunit deux notes d’un même chapitre', () => {
    const a = colorer(vide(), [1], 'jaune', J), b = colorer(vide(), [2], 'vert', J);
    expect(fusionner([a, b]).versets).toEqual({ 1: 'jaune', 2: 'vert' });
  });

  it('liste les passages : versets qui se suivent ensemble, mots à part, notes comprises', () => {
    let e = colorer(vide(), [16, 17, 18], 'jaune', J);
    e = colorer(e, [20], 'jaune', J);
    e = noter(e, 1, 'Seule', J);
    e = colorerMots(e, { ...mot('monde', 'bleu'), v: 2, w: 2 }, T, J, id);
    e = noter(e, 2, 'Sur des mots', J);
    const p = passages(new Map([['42.3', e]]));
    expect(p.map((x) => [x.versets.join(','), x.k, x.note, x.mot?.t ?? ''])).toEqual([
      ['1', null, 'Seule', ''], ['2', 'bleu', 'Sur des mots', 'monde'], ['16,17,18', 'jaune', '', ''], ['20', 'jaune', '', '']
    ]);
  });
});
