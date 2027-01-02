import { describe, expect, it } from 'vitest';
import { bonusHeure, classer, codeDevine, decompte, dureeDite, frequence, repartir } from './logique.ts';

describe('les points', () => {
  it('moins c’est fréquent, plus ça vaut', () => {
    const p = [{ frequence: 'quotidien' as const }, { frequence: 'hebdo' as const, jours: [0, 1, 2, 3, 5, 6] }, { frequence: 'hebdo' as const, jours: [1, 3] }, { frequence: 'hebdo' as const, jours: [5] }, { frequence: 'mensuel' as const }, { frequence: 'une_fois' as const }].map((r) => frequence(r).points);
    expect(p).toEqual([1, 2, 3, 5, 7, 8]);
  });
  it('le bonus monte à l’approche de l’heure', () => {
    expect([0, 420, 545, 590, 600, 660].map((m) => bonusHeure(m, 600, 660).points)).toEqual([0, 1, 3, 5, 6, 4]);
  });
  it('additionne les quatre critères ; sans réglage : moyen', () => {
    expect(decompte({}, { frequence: 'quotidien' }, 6)).toMatchObject({ base: 7, total: 13 });
    expect(decompte({ priorite: 'critique', difficulte: 'tres' }, { frequence: 'une_fois' }, 0).total).toBe(24);
  });
  it('à faire d’abord par points, les faites à la fin', () => {
    const a = (titre: string, total: number, fait = false, debut = 0) => ({ titre, fait, debut, points: { total } as never });
    expect(classer([a('fait', 30, true), a('petit', 5), a('grand', 20)]).map((x) => x.titre)).toEqual(['grand', 'petit', 'fait']);
  });
});

describe('le temps', () => {
  it('devine la source avec prudence', () => {
    expect(['Lecture de la Bible', 'Méditation', 'Prière · communion avec Dieu', 'PA', 'Prendre 2h de prière pendant le trajet', 'Prêcher l’Évangile en 1 à 1', 'Lecture · littérature chrétienne'].map(codeDevine)).toEqual(['BR', 'DDEWG', 'PA', 'PA', 'PA', 'EVANG', 'CL']);
    expect(codeDevine('Travail · Hydro-Québec et prière')).toBeNull();
    expect(codeDevine('Repos')).toBeNull();
  });
  it('remplit les tâches d’une même source dans l’ordre, le surplus à la dernière servie', () => {
    const l = [{ id: 'a', source: 'p', prevu: 100, direct: 0 }, { id: 'b', source: 'p', prevu: 100, direct: 30 }, { id: 'c', source: 'p', prevu: 100, direct: 0 }];
    expect([...repartir(l, new Map([['p', 120]]))]).toEqual([['a', 100], ['b', 20]]);
    expect([...repartir(l, new Map([['p', 400]]))]).toEqual([['a', 100], ['b', 70], ['c', 230]]);
  });
  it('dit les durées', () => {
    expect([2700, 7200, 3900].map(dureeDite)).toEqual(['45 min', '2 h', '1 h 05']);
  });
});
