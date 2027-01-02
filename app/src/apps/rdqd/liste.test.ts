import { describe, expect, it } from 'vitest';
import { compte, entreeNumerotee, lignesPriere, lirePassages, pageHtml, restant } from './liste.ts';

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

describe('le lieu et les prières numérotées', () => {
  it('ajoute le numéro du point quand il n’en écrit pas', () => {
    expect(lignesPriere('Merci', 2, false)).toEqual(['2. Merci']);
    expect(lignesPriere('  ', 2, false)).toEqual([]);
  });
  it('garde ses numéros sans les doubler', () => {
    expect(lignesPriere('1. Ô Père', 1, true)).toEqual(['1. Ô Père']);
    expect(lignesPriere('1. Ô Père', 1, false)).toEqual(['1. Ô Père']);
    expect(lignesPriere('1. Une\n2. Deux\n3. ', 2, false)).toEqual(['Point 2', '1. Une', '2. Deux']);
    expect(lignesPriere('1.5 heure de plus', 1, true)).toEqual(['1. 1.5 heure de plus']);
  });
  it('numérote la ligne suivante à Entrée, et s’arrête sur un numéro vide', () => {
    expect(entreeNumerotee('', 0)).toEqual({ texte: '1. ', position: 3 });
    expect(entreeNumerotee('Une', 3)).toEqual({ texte: '1. Une\n2. ', position: 10 });
    expect(entreeNumerotee('1. Une', 6)).toEqual({ texte: '1. Une\n2. ', position: 10 });
    expect(entreeNumerotee('1. Une\n2. ', 10)).toEqual({ texte: '1. Une\n', position: 7 });
  });
  it('met le lieu à côté des heures', () => {
    const h = pageHtml({ titre: 'T', heures: '8h00-8h40 (40 min)', endroit: ' Ma chambre ', attente: '', blocs: [], prieres: {}, pas: '' });
    expect(h).toContain('<p>8h00-8h40 (40 min) · Ma chambre</p>');
  });
});
