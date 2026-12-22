import { describe, expect, it } from 'vitest';
import { aPorter, apres, basculerPorte, composerPsaume, depuis, duree, dureeChrono, exauces, phraseAmorcee, phraseInvitation, phraseLibre, poserLigne, totaux } from './logique.ts';

describe('durées', () => {
  it('affiche le chrono et les temps passés', () => {
    expect(dureeChrono(249)).toBe('04:09');
    expect(dureeChrono(3723)).toBe('1:02:03');
    expect(duree(0)).toBe('0 min');
    expect(duree(45 * 60)).toBe('45 min');
    expect(duree(7200)).toBe('2 h');
    expect(duree(7500)).toBe('2 h 05');
  });
  it('totalise le jour, la semaine (dès lundi), le mois, l’année et les sept derniers jours', () => {
    // 2026-12-22 est un mardi.
    const t = totaux(new Map([['2026-12-22', 600], ['2026-12-21', 100], ['2026-12-20', 7000], ['2026-11-30', 50], ['2025-12-22', 9]]), '2026-12-22');
    expect(t).toMatchObject({ jour: 600, semaine: 700, mois: 7700, annee: 7750 });
    expect(t.sept).toHaveLength(7);
    expect(t.sept.at(-1)).toEqual({ jour: '2026-12-22', secondes: 600 });
    expect(t.sept[4].secondes).toBe(7000);
  });
});

describe('psaume', () => {
  it('pose une ligne sans la doubler', () => {
    const l = poserLigne([{ cle: 'a', texte: 'Tu es bon' }, { cle: 'b', texte: 'x' }], { cle: 'a', texte: 'Tu es bon : toujours' });
    expect(l.map((x) => x.texte)).toEqual(['Tu es bon : toujours', 'x']);
  });
  it('tourne les phrases', () => {
    expect(phraseInvitation('Tu es bon', ' tu m’as gardé. ')).toBe('Tu es bon : tu m’as gardé');
    expect(phraseInvitation('Tu es bon')).toBe('Tu es bon');
    expect(phraseLibre('La santé.')).toBe('Merci pour la santé');
    expect(phraseLibre('L’examen réussi')).toBe('Merci pour l’examen réussi');
    expect(phraseLibre('Marie')).toBe('Merci pour Marie');
    expect(phraseLibre('avoir tenu')).toBe('Merci d’avoir tenu');
    expect(phraseLibre('Tu m’as relevé')).toBe('Tu m’as relevé');
    expect(phraseLibre('  ')).toBe('');
    expect(phraseAmorcee('Tu as relevé', 'mon courage!')).toBe('Tu as relevé mon courage');
    expect(phraseAmorcee('Tu as relevé', ' ')).toBe('');
    expect(composerPsaume([{ cle: 'a', texte: 'Tu es bon' }], 'car sa bonté demeure à toujours !')).toBe('Tu es bon,\ncar sa bonté demeure à toujours !');
  });
});

describe('sujets', () => {
  const s = (id: string, porte: string[] = [], exauce?: string) => ({ id, texte: id, cree: '2026-12-01', porte, exauce });
  it('porte une fois par jour et propose d’abord les oubliés', () => {
    const x = basculerPorte(s('a'), '2026-12-22');
    expect(x.porte).toEqual(['2026-12-22']);
    expect(basculerPorte(x, '2026-12-22').porte).toEqual([]);
    expect(aPorter([x, s('b', ['2026-12-10']), s('c')]).map((y) => y.id)).toEqual(['c', 'b', 'a']);
  });
  it('date les attentes et les exaucements', () => {
    expect(depuis('2026-12-22', '2026-12-22')).toBe('demandé aujourd’hui');
    expect(depuis('2026-12-21', '2026-12-22')).toBe('depuis 1 jour');
    expect(apres('2026-10-02', '2026-12-05')).toBe('après 64 jours de prière');
    expect(exauces([s('a'), s('b', [], '2026-12-01'), s('c', [], '2026-12-09')]).map((y) => y.id)).toEqual(['c', 'b']);
  });
});
