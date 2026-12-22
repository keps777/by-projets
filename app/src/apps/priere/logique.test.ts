import { describe, expect, it } from 'vitest';
import { graces, parts, rayons, secondesDe } from './annee.ts';
import { chaine, chemin, grain, trace } from './dessins.ts';
import { aObeir, aPorter, attendu, basculerPorte, composerPsaume, duree, dureeChrono, exauces, file, joursJusqua, phraseAmorcee, phraseAvance, phraseLibre, poserLigne, totaux } from './logique.ts';
import { REGLAGES, type Projet, type Seance } from './modele.ts';
import { avances, basculerJour, fini, jourCourant, marquer } from './projets.ts';
import { aller, creerCours, ecoule, figer, momentDe, relancer, reste, secondesParMoment } from './seance.ts';

const s = (id: string, porte: string[] = [], exauce?: string) => ({ id, texte: id, cree: '2026-12-01', porte, exauce });
const temps = (id: string, plus: Partial<Seance> = {}): Seance => ({ id, jour: '2026-12-21', debut: 400, secondes: 600, moments: {}, mercis: 0, demandes: 0, entendu: '', obeir: '', ...plus });

describe('durées et totaux', () => {
  it('affiche le chrono et les temps passés', () => {
    expect(dureeChrono(249)).toBe('04:09');
    expect(dureeChrono(3723)).toBe('1:02:03');
    expect(duree(0)).toBe('0 min');
    expect(duree(45 * 60)).toBe('45 min');
    expect(duree(7500)).toBe('2 h 05');
    expect(secondesDe('90 min')).toBe(5400);
    expect(secondesDe('99999')).toBe(86400);
  });
  it('totalise le jour, la semaine (dès lundi) et l’année', () => {
    // 2026-12-22 est un mardi.
    expect(totaux(new Map([['2026-12-22', 600], ['2026-12-21', 100], ['2026-12-20', 7000], ['2025-12-22', 9]]), '2026-12-22')).toEqual({ jour: 600, semaine: 700, annee: 7700 });
  });
});

describe('grâces', () => {
  it('pose une ligne sans la doubler et garde son heure', () => {
    const l = poserLigne([{ cle: 'a', texte: 'Tu es bon', heure: 400 }, { cle: 'b', texte: 'x' }], { cle: 'a', texte: 'Tu es bon, toujours', heure: 900 });
    expect(l).toEqual([{ cle: 'a', texte: 'Tu es bon, toujours', heure: 400 }, { cle: 'b', texte: 'x' }]);
  });
  it('tourne les phrases', () => {
    expect(phraseLibre('La santé.')).toBe('Merci pour la santé');
    expect(phraseLibre('avoir tenu')).toBe('Merci d’avoir tenu');
    expect(phraseLibre('Tu m’as relevé')).toBe('Tu m’as relevé');
    expect(phraseAvance('un emploi.')).toBe('Merci d’avance : un emploi');
    expect(phraseAmorcee('Je te loue pour…', 'ta paix !')).toBe('Je te loue pour ta paix');
    expect(phraseAmorcee('Je te loue pour…', ' ')).toBe('');
    expect(composerPsaume([{ cle: 'a', texte: 'Tu es bon' }], 'refrain')).toBe('Tu es bon,\nrefrain');
  });
});

describe('sujets et personnes', () => {
  it('porte une fois par jour et propose d’abord les oubliés', () => {
    const x = basculerPorte(s('a'), '2026-12-22');
    expect(basculerPorte(x, '2026-12-22').porte).toEqual([]);
    expect(aPorter([x, s('b', ['2026-12-10']), s('c')]).map((y) => y.id)).toEqual(['c', 'b', 'a']);
    expect(exauces([s('a'), s('b', [], '2026-12-01'), s('c', [], '2026-12-09')]).map((y) => y.id)).toEqual(['c', 'b']);
    expect(joursJusqua('2026-10-02', '2026-12-05')).toBe(64);
    expect(joursJusqua('2026-10-02', '2026-10-02')).toBe(1);
  });
  it('suit le rythme', () => {
    const auj = '2026-12-22';
    expect(attendu({ porte: ['2026-12-21'] }, auj)).toBe(true);
    expect(attendu({ porte: [auj] }, auj)).toBe(false);
    expect(attendu({ porte: ['2026-12-18'], rythme: 'semaine' }, auj)).toBe(false);
    expect(attendu({ porte: ['2026-12-15'], rythme: 'semaine' }, auj)).toBe(true);
    expect(attendu({ porte: ['2026-12-01'], rythme: 'fois' }, auj)).toBe(false);
  });
  it('réunit sujets ouverts et personnes, avec le nom de « pour qui »', () => {
    const f = file([{ ...s('s1'), qui: 'p1' }, s('s2', [], '2026-12-02')], [{ id: 'p1', nom: 'Anne', cercle: 'Amis', pour: 'la paix', porte: ['2026-12-20'] }]);
    expect(f.map((x) => [x.id, x.qui, x.texte])).toEqual([['s1', 'Anne', 's1'], ['p1', 'Anne', 'la paix']]);
  });
  it('garde sous les yeux la dernière décision jusqu’à ce qu’elle soit faite', () => {
    const auj = '2026-12-22';
    const liste = [temps('a', { jour: '2026-12-19', obeir: 'ancienne' }), temps('b', { obeir: 'appeler' }), temps('c', { jour: auj })];
    expect(aObeir(liste, auj)?.id).toBe('b');
    expect(aObeir([temps('b', { obeir: 'appeler', obei: auj })], auj)?.id).toBe('b');
    expect(aObeir([liste[0], temps('b', { obeir: 'appeler', obei: '2026-12-21' })], auj)).toBeNull();
  });
});

describe('la prière guidée', () => {
  const durees = { ...REGLAGES.durees, repentance: 0 };
  it('enchaîne les moments qui ont une durée, ou un seul', () => {
    expect(creerCours(durees, null, 0).moments).toEqual(['louange', 'merci', 'demandes', 'attente']);
    expect(creerCours(durees, 'repentance', 0).moments).toEqual(['repentance']);
  });
  it('décompte, met en pause, passe et ne compte pas la pause', () => {
    let c = creerCours(durees, null, 0);
    expect(reste(c, durees, 60_000)).toBe(120);
    c = figer(c, 60_000);
    expect(reste(c, durees, 500_000)).toBe(120);
    c = relancer(c, 500_000);
    c = aller(c, 1, 510_000);
    expect(momentDe(c)).toBe('merci');
    expect(ecoule(c, 'louange', 900_000)).toBe(70_000);
    expect(secondesParMoment(c, 540_000)).toEqual({ louange: 70, merci: 30 });
  });
  it('plafonne le moment fini tout seul après une longue absence', () => {
    const c = aller(creerCours(durees, null, 0), 1, 3_600_000, durees.louange);
    expect(secondesParMoment(c, 3_600_000)).toEqual({ louange: 180 });
    expect(aller(c, 99, 3_600_000).pas).toBe(3);
  });
});

describe('projets', () => {
  const p: Projet = { id: 'p', nom: 'x', jours: 7, mode: 'merci', cree: '2026-12-01', faits: ['2026-12-02', '2026-12-05'] };
  it('ne recule pas quand des jours sont manqués', () => {
    expect(jourCourant(p, '2026-12-22')).toBe(3);
    expect(jourCourant(marquer(p, '2026-12-22'), '2026-12-22')).toBe(3);
    expect(marquer(marquer(p, '2026-12-22'), '2026-12-22').faits).toHaveLength(3);
    expect(fini({ ...p, jours: 2 })).toBe(true);
  });
  it('avance avec la séance qui contient son moment, et se corrige à la main', () => {
    expect(avances([p], ['louange'], '2026-12-22')).toEqual([]);
    expect(avances([p], ['merci'], '2026-12-22')[0].faits).toHaveLength(3);
    expect(basculerJour(p, 1, '2026-12-22').faits).toEqual(['2026-12-05']);
    expect(basculerJour(p, 3, '2026-12-22').faits).toHaveLength(3);
    expect(basculerJour(p, 5, '2026-12-22')).toBe(p);
  });
});

describe('année et dessins', () => {
  it('dessine un rayon par jour, aujourd’hui en rouge', () => {
    const r = rayons(new Map([['2026-01-01', 3600]]), '2026-12-22');
    expect(r).toHaveLength(365);
    expect(r[0].ton).toBe('encre');
    expect(r.filter((x) => x.ton === 'rouge')).toHaveLength(1);
    expect(r.at(-1)?.ton).toBe('trait');
  });
  it('compte les grâces et les parts de l’année', () => {
    expect(graces([{ jour: '2026-01-01', lignes: [{ cle: 'a', texte: 'a' }] }, { jour: '2025-01-01', lignes: [{ cle: 'a', texte: 'a' }] }], '2026')).toBe(1);
    expect(parts([temps('a', { moments: { merci: 300, attente: 100 } })], '2026')).toEqual([{ moment: 'merci', part: 75 }, { moment: 'attente', part: 25 }]);
  });
  it('borne les points et serpente le chemin', () => {
    expect(grain(0, 100, 10, 100)).toEqual([]);
    expect(grain(5000, 100, 10, 100)).toHaveLength(600);
    expect(chaine(1)).toHaveLength(2);
    expect(chaine(400)).toHaveLength(120);
    const c = chemin(9);
    expect([c.cases[6].x, c.cases[7].x, c.cases[7].y]).toEqual([364, 364, 192]);
    expect(trace(c.cases, 2)).toBe('M28 62H84');
  });
});
