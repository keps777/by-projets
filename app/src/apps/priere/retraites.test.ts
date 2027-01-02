import { describe, expect, it } from 'vitest';
import { compteRetraite, diteRetraites, minutesRetraite, nomMesure, resteRetraite, aCompleter } from './retraites.ts';

describe('retraites de prière', () => {
  it('lit la durée dans le nom de la mesure', () => {
    expect(minutesRetraite(nomMesure(15))).toBe(15);
    expect(minutesRetraite('Retraite de 20 min')).toBe(20);
    expect(minutesRetraite('Retraites personnelles')).toBeNull();
    expect(minutesRetraite('Temps de prière')).toBeNull();
  });

  it('compte une retraite à partir de sa durée', () => {
    expect(compteRetraite(14 * 60, 15)).toBe(false);
    expect(compteRetraite(15 * 60 - 20, 15)).toBe(true);
    expect(compteRetraite(45 * 60, 15)).toBe(true);
    expect(resteRetraite(600, 15)).toBe(300);
    expect(resteRetraite(2000, 15)).toBe(0);
    expect(diteRetraites(1, 10)).toBe('1 retraite sur 10');
  });
});

describe('rattraper les temps sans retraite', () => {
  it('compte les temps du chrono assez longs, une seule fois', () => {
    const s = (id: string, plus = {}) => ({ id, source: 'minuteur', occurrence_id: null, ...plus });
    const t = (saisie_id: string, n: number, cle = 'temps') => ({ saisie_id, cle, valeur_num: n });
    const saisies = [s('long'), s('court'), s('deja'), s('bloc', { occurrence_id: 'o' }), s('main', { source: 'manuel' })];
    const valeurs = [t('long', 900), t('court', 600), t('deja', 1000), t('deja', 1, 'fois'), t('bloc', 900), t('main', 900)];
    expect(aCompleter(saisies, valeurs, 'fois', 15)).toEqual(['long']);
  });
});
