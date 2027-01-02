import { describe, expect, it } from 'vitest';
import { compteRetraite, diteRetraites, minutesRetraite, nomMesure, resteRetraite } from './retraites.ts';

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
