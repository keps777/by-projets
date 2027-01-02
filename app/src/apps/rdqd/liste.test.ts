import { describe, expect, it } from 'vitest';
import { compte, lirePassages, pageHtml, restant } from './liste.ts';

describe('la RDQD en liste', () => {
  it('compte le temps de chaque étape', () => {
    expect(restant(0, 0)).toBe(300);
    expect(compte(restant(2, 60_000))).toBe('14:00');
    expect(compte(restant(4, 65_000))).toBe('+0:05');
  });

  it('lit un passage quand la référence précède le texte', () => {
    const [a, b] = lirePassages('Actes 3:6-7 « Alors Pierre lui dit: Je n’ai ni argent ;\nlève-toi et marche. »\n\nActes 3:12 « Pierre, voyant cela »');
    expect(a).toMatchObject({ l: 43, c: 3, de: 6, a: 7, cite: 'Alors Pierre lui dit: Je n’ai ni argent ; lève-toi et marche.' });
    expect(b).toMatchObject({ de: 12, cite: 'Pierre, voyant cela' });
  });

  it('lit une copie d’application de Bible (référence après le texte)', () => {
    const [p] = lirePassages('“La lumière luit dans les ténèbres.”\n\u202d\u202dJean\u202c \u202d1\u202c:\u202d5\u202c \u202dLSG\u202c\u202c');
    expect(p).toMatchObject({ nom: 'Jean', c: 1, de: 5, cite: 'La lumière luit dans les ténèbres.' });
  });

  it('ne devine pas une référence absente', () => {
    expect(lirePassages('Alors Pierre lui dit')).toEqual([]);
  });

  it('écrit la page : titre, passages et points, prières au même numéro', () => {
    const bloc = (id: string, de: number, points: string[]) => ({ id, l: 43, c: 3, de, a: de, cite: 'Texte <ici>', nb: 0, points: points.map((t, i) => ({ id: `${id}${i}`, g: 'point' as const, cle: false, t })) });
    const h = pageHtml({ titre: 'Au nom de Jésus', heures: '7h00-7h31 (31 min)', attente: 'Me voici', blocs: [bloc('a', 6, ['Un', 'Deux']), bloc('b', 12, ['Trois'])], prieres: { b0: 'Merci' }, pas: '' });
    expect(h.startsWith('<h1>Au nom de Jésus</h1><p>7h00-7h31 (31 min)</p>')).toBe(true);
    expect(h).toContain('<p><strong>Actes 3:6</strong> « Texte &lt;ici&gt; »</p><ol><li>Un</li><li>Deux</li></ol>');
    expect(h).toContain('<p>3. Merci</p>');
    expect(h).not.toContain('Pas d’obéissance');
  });
});
