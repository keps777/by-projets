import { describe, expect, it } from 'vitest';
import { APPLIS } from '../../apps/registre.ts';
import { trouverRoute } from '../../routes.ts';
import { adresseOuvrable, lienRaccourci, nomRaccourci } from './adresses.ts';
import { LIENS, SUITE, THEMES } from './defauts.ts';
import { assembler, deplacer, fusion, initiales, ordonner, visibles, type Lien, type Theme } from './logique.ts';

describe('adresses', () => {
  it('accepte le web, les applications, la suite et les raccourcis', () => {
    for (const u of ['https://claude.ai/new', 'whatsapp://app', 'googlegmail://', 'ms-outlook://', 'comgooglemaps://', 'tg://', 'mailto:', 'sms:', 'youversion://', '/rdqd', 'shortcuts://create-shortcut'])
      expect(adresseOuvrable(u), u).toBe(u);
    expect(adresseOuvrable(' perplexity.ai ')).toBe('https://perplexity.ai/');
  });
  it('refuse ce qui pourrait exécuter ou tromper', () => {
    for (const u of ['javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'java\nscript:alert(1)', 'data:text/html,a', 'vbscript:x', 'file:///x', 'blob:https://a.b/c', 'intent://x',
      '//exemple.com', '/inconnu', '/rdqd/../x', 'https://a:b@exemple.com', 'https:exemple.com', 'tel:abc', 'mon app://x', 'appli://a b', 'bonjour', '', 12])
      expect(adresseOuvrable(u), JSON.stringify(u)).toBeNull();
  });
  it('écrit et relit un raccourci, accents compris', () => {
    const url = lienRaccourci(' Ouvrir Téléphone ');
    expect(url).toBe('shortcuts://run-shortcut?name=Ouvrir%20T%C3%A9l%C3%A9phone');
    expect(nomRaccourci(url)).toBe('Ouvrir Téléphone');
    expect(adresseOuvrable(url)).toBe(url);
    expect(nomRaccourci('https://exemple.com')).toBeNull();
    expect(nomRaccourci('shortcuts://run-shortcut?name=%E0')).toBeNull();
  });
});

describe('contenu d’origine', () => {
  it('n’a que des identifiants uniques, des thèmes connus et des adresses permises', () => {
    expect(new Set(LIENS.map((l) => l.id)).size).toBe(LIENS.length);
    const themes = new Set(THEMES.map((t) => t.id));
    for (const l of LIENS) {
      expect(themes.has(l.theme), l.id).toBe(true);
      expect(adresseOuvrable(l.url), l.id).toBe(l.url);
      expect(l.id).not.toContain(':');
    }
  });
  it('range toutes les applications de la suite, et l’appareil photo derrière un raccourci', () => {
    expect(LIENS.filter((l) => l.theme === SUITE).map((l) => l.url)).toEqual(APPLIS.map((a) => a.base));
    expect(nomRaccourci(LIENS.find((l) => l.nom === 'Appareil photo')!.url)).toBe('Ouvrir Appareil photo');
  });
  it('a son écran à /apps', () => {
    expect(trouverRoute('/apps')?.route.motif).toBe('/apps');
  });
});

describe('assembler', () => {
  const themes: Theme[] = [{ id: 't1', nom: 'Un' }, { id: 't2', nom: 'Deux' }];
  const l = (id: string, theme: string, plus: Partial<Lien> = {}): Lien => ({ id, theme, nom: id, url: 'https://exemple.com/', ...plus });
  it('remplace, ajoute et retire', () => {
    expect(fusion([l('a', 't1'), l('b', 't1')], [l('b', 't1', { supprime: true }), l('c', 't2'), l('a', 't2')]))
      .toEqual([l('a', 't2'), l('c', 't2')]);
  });
  it('ordonne et laisse à la suite ce qui est nouveau', () => {
    expect(ordonner([{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], ['c', 'x', 'a']).map((x) => x.id)).toEqual(['c', 'a', 'b', 'd']);
    expect(deplacer(['a', 'b'], 'b', -1)).toEqual(['b', 'a']);
    expect(deplacer(['a', 'b'], 'a', -1)).toEqual(['a', 'b']);
    expect(deplacer(['a', 'b'], 'z', 1)).toEqual(['a', 'b']);
  });
  it('écarte les adresses refusées, puis les masqués et les thèmes vides de la vue', () => {
    const g = assembler(themes, [l('a', 't1', { masque: true }), l('b', 't1'), l('x', 't1', { url: 'javascript:1' }), l('o', 'disparu')], { themes: ['t2', 't1'], liens: {} });
    expect(g.map((x) => [x.theme.id, x.liens.map((y) => y.id)])).toEqual([['t2', []], ['t1', ['a', 'b']]]);
    expect(visibles(g).map((x) => [x.theme.id, x.liens.map((y) => y.id)])).toEqual([['t1', ['b']]]);
    expect(visibles([{ theme: { id: 't', nom: 'T', masque: true }, liens: [l('b', 't')] }])).toEqual([]);
  });
  it('donne deux lettres à la place d’un logo', () => {
    expect(['Claude', 'Appareil photo', 'Winning - Muslim', 'Donner à Dieu', 'X', ' '].map(initiales)).toEqual(['Cl', 'AP', 'WM', 'DD', 'X', '?']);
  });
});
