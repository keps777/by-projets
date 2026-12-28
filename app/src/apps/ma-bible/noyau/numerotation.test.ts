import { describe, expect, it } from 'vitest';
import { LIVRES } from '@core/bible.ts';
import { chapitreDiffere, depuisDarby, nbChapitres, nbVersets, versDarby } from './numerotation.ts';
import { refsDarby, vueChapitre } from './vue-chapitre.ts';

const TEXTES = import.meta.glob<string[][]>('../../../../public/bible/{lsg,darby,martin}/*.json', { eager: true, import: 'default' });
const livre = (v: string, l: number) => TEXTES[`../../../../public/bible/${v}/${l}.json`];
const somme = (n: number[]) => n.reduce((a, b) => a + b, 0);

describe('tables', () => {
  it('suivent les textes Louis Segond : 1189 chapitres, 31102 versets', () => {
    for (let l = 0; l < 66; l++) {
      expect(nbChapitres(l)).toBe(LIVRES[l].chapitres);
      expect(livre('lsg', l).map((c) => c.length)).toEqual(Array.from({ length: nbChapitres(l) }, (_, c) => nbVersets(l, c + 1)));
    }
    expect(somme(LIVRES.map((_, l) => somme(Array.from({ length: nbChapitres(l) }, (_, c) => nbVersets(l, c + 1)))))).toBe(31102);
  });

  it.each(['lsg', 'martin'])('chaque verset %s trouve son verset Darby, et chaque verset Darby écrit est atteint', (version) => {
    for (let l = 0; l < 66; l++) {
      const atteints = new Set<string>();
      livre(version, l).forEach((ch, c) => ch.forEach((_, v) => {
        for (const [cd, vd] of versDarby(version, l, c + 1, v + 1)) {
          expect(livre('darby', l)[cd - 1]?.[vd - 1], `${version} ${l} ${c + 1}:${v + 1} → ${cd}:${vd}`).toBeDefined();
          atteints.add(`${cd}.${vd}`);
        }
      }));
      const manquent = livre('darby', l).flatMap((ch, c) => ch.map((t, v) => (t.trim() && !atteints.has(`${c + 1}.${v + 1}`) ? `${c + 1}:${v + 1}` : '')).filter(Boolean));
      expect(manquent, `livre ${l}`).toEqual([]);
    }
  });
});

describe('passages numérotés autrement', () => {
  it('titre de psaume, coupure de chapitre, Joël et Malachie', () => {
    expect(versDarby('lsg', 18, 51, 1)).toEqual([[51, 1], [51, 2], [51, 3]]);
    expect(versDarby('lsg', 18, 51, 10)).toEqual([[51, 12]]);
    expect(depuisDarby('lsg', 18, 51, 12)).toEqual([51, 10]);
    expect(versDarby('lsg', 0, 31, 55)).toEqual([[32, 1]]);
    expect(versDarby('lsg', 28, 3, 1)).toEqual([[4, 1]]);
    expect(versDarby('lsg', 38, 4, 1)).toEqual([[3, 19]]);
    expect(versDarby('darby', 38, 3, 19)).toEqual([[3, 19]]);
    expect(versDarby('lsg', 42, 3, 16)).toEqual([[3, 16]]);
    expect(chapitreDiffere('lsg', 42, 3)).toBe(false);
    expect(chapitreDiffere('lsg', 18, 51)).toBe(true);
  });

  it('range le texte Darby sous le chapitre Segond, avec ses propres numéros', () => {
    const joel = vueChapitre('darby', 28, 2, { darby: livre('darby', 28) });
    expect(joel.at(-1)!.numero).toBe('3:5');
    expect(joel).toHaveLength(32);
    expect(vueChapitre('darby', 0, 31, { darby: livre('darby', 0) }).at(-1)!.numero).toBe('32:1');
    expect(refsDarby(38, 4)).toEqual([[3, 19], [3, 20], [3, 21], [3, 22], [3, 23], [3, 24]]);
  });

  it('aligne les deux versions verset par verset', () => {
    const ps = vueChapitre('deux', 18, 51, { lsg: livre('lsg', 18), darby: livre('darby', 18) });
    expect(ps).toHaveLength(nbVersets(18, 51));
    expect(ps[9].texte).toContain('crée en moi un coeur pur');
    expect(ps[9].autre!.texte).toContain('Crée-moi un cœur pur');
    expect(ps[0].autre!.numero).toBe('1-3');
  });
});
