import { describe, expect, it } from 'vitest';
import { ajouter, dureesSans, listeThemes, remettre, retirer, themeDe } from './themes.ts';
import { REGLAGES, type Bulletin, type Themes } from './modele.ts';

const VIDE: Themes = { ajoutes: [], retires: [] };

describe('les thèmes de prière', () => {
  it('commence avec les cinq moments', () => {
    expect(listeThemes(VIDE).map((t) => t.nom)).toEqual(['Louange', 'Repentance', 'Actions de grâce', 'Demandes', 'Attente']);
  });

  it('ajoute un thème sans le doubler', () => {
    const a = ajouter(VIDE, '  Ma   nation ', 'n1')!;
    expect(a.cle).toBe('t:n1');
    expect(listeThemes(a.themes).at(-1)).toEqual({ cle: 't:n1', nom: 'Ma nation', moment: null });
    expect(ajouter(a.themes, 'ma nation', 'n2')!.cle).toBe('t:n1');
    expect(ajouter(VIDE, '   ', 'n3')).toBeNull();
  });

  it('retire n’importe quel thème ; un moment d’origine peut revenir', () => {
    const sans = retirer(VIDE, 'repentance');
    expect(listeThemes(sans).map((t) => t.cle)).not.toContain('repentance');
    expect(remettre(sans, 'repentance')).toEqual(VIDE);
    expect(ajouter(sans, 'repentance', 'x')!).toEqual({ themes: VIDE, cle: 'repentance' });
    const a = ajouter(VIDE, 'Ma nation', 'n1')!;
    expect(retirer(a.themes, a.cle)).toEqual(VIDE);
  });

  it('un bulletin dont le thème n’existe plus reste, sans thème', () => {
    const b: Bulletin = { id: 'b', titre: 'T', cree: '2026-12-28', sujets: [], faits: {}, theme: 'repentance' };
    expect(themeDe(b, listeThemes(VIDE))).toBe('repentance');
    expect(themeDe(b, listeThemes(retirer(VIDE, 'repentance')))).toBeNull();
  });

  it('saute un moment retiré sans toucher aux réglages', () => {
    expect(dureesSans(REGLAGES.durees, ['repentance']).repentance).toBe(0);
    expect(REGLAGES.durees.repentance).toBe(180);
  });
});
