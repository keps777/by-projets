import { describe, expect, it } from 'vitest';
import { bilanMoisBible, butsDuJour, caseBible, completion, detailMois, journee, luParJour, montrees, periodeDe, plusGrand, type Mesure, type ProjetLecture } from './accueil.ts';

// Samedi 2 janvier 2027 ; la semaine commence le lundi 28 décembre.
const AUJ = '2027-01-02', LUNDI = '2026-12-28';
const carte = (o: Record<string, number>) => new Map(Object.entries(o));
const chapitres = (cible: number | null, parJour: Record<string, number> = {}, plus: Partial<Mesure> = {}): Mesure =>
  ({ cle: 'nombre:chapitres', type: 'nombre', unite: 'chapitres', periode: 'jour', cible, pilote: true, parJour: carte(parJour), ...plus });
const temps = (cible: number | null, parJour: Record<string, number> = {}, plus: Partial<Mesure> = {}): Mesure =>
  ({ cle: 'temps', type: 'temps', unite: 'min', periode: 'jour', cible, pilote: false, parJour: carte(parJour), ...plus });
const projet = (mesures: Mesure[], plus: Partial<ProjetLecture> = {}): ProjetLecture => ({ id: 'p', nom: 'Lire la Bible', debut: '2027-01-01', fin: null, mesures, ...plus });

describe('chapitres lus par jour', () => {
  it('compte les relectures, ignore « déjà lu avant » et les chapitres impossibles', () => {
    const journal = [
      { j: AUJ, h: 600, vs: 'lsg', ch: [[42, 3], [42, 3]] as [number, number][] },
      { j: AUJ, h: 700, vs: 'lsg', ch: [[42, 99]] as [number, number][] },
      { j: null, h: null, vs: '', ch: [[0, 1]] as [number, number][] }
    ];
    expect(luParJour(journal)).toEqual(carte({ [AUJ]: 2 }));
    expect(luParJour(journal, 'versets').get(AUJ)).toBe(72);
  });

  it('rapport et application : le plus grand par jour, jamais la somme', () => {
    expect(plusGrand(carte({ a: 5, b: 1 }), carte({ a: 3, b: 4, c: 2 }))).toEqual(carte({ a: 5, b: 4, c: 2 }));
  });
});

describe('la grande carte', () => {
  const chap = carte({ [LUNDI]: 4, [AUJ]: 3 }), t = carte({ [LUNDI]: 3600, [AUJ]: 35 * 60 });

  it('sans objectif : les chapitres en grand, le temps au pied', () => {
    expect(journee(chap, t, { chapitres: null, temps: null }, AUJ, LUNDI)).toEqual({
      valeur: '3', cible: 'chapitres', pct: null, reste: 'Pas d’objectif du jour', sansBut: true, gauche: '35 min de lecture', droite: 'Semaine 7 ch.'
    });
  });

  it('sans objectif ni chapitre mais du temps : le temps en grand', () => {
    const j = journee(carte({}), t, { chapitres: null, temps: null }, AUJ, LUNDI);
    expect([j.valeur, j.cible, j.gauche, j.droite]).toEqual(['35 min', '', '0 ch.', 'Semaine 1 h 35']);
  });

  it('rien de lu : des zéros, rien d’inventé', () => {
    const j = journee(carte({}), carte({}), { chapitres: null, temps: null }, AUJ, LUNDI);
    expect([j.valeur, j.cible, j.gauche]).toEqual(['0', 'chapitre', '0 min de lecture']);
  });

  it('objectifs en chapitres et en temps : ce qui reste des deux', () => {
    const buts = butsDuJour([projet([chapitres(7, { [AUJ]: 3 }), temps(45 * 60, { [AUJ]: 35 * 60 })])], AUJ);
    const j = journee(chap, t, buts, AUJ, LUNDI);
    expect([j.valeur, j.cible, j.reste, j.gauche]).toEqual(['3', 'chapitres sur 7', 'Reste 4 ch. et 10 min', '35 min sur 45 min']);
    expect(Math.round(j.pct!)).toBe(43);
  });

  it('objectif de temps seul, atteint : le temps en grand', () => {
    const buts = butsDuJour([projet([temps(30 * 60, { [AUJ]: 35 * 60 })])], AUJ);
    const j = journee(chap, t, buts, AUJ, LUNDI);
    expect([j.valeur, j.cible, j.pct, j.reste, j.gauche]).toEqual(['35 min', 'sur 30 min', 100, '✓ Objectif atteint', '3 ch.']);
  });

  it('un projet pas encore commencé ne fixe pas d’objectif', () => {
    expect(butsDuJour([projet([chapitres(7)], { debut: '2027-02-01' })], AUJ)).toEqual({ chapitres: null, temps: null });
  });
});

describe('les projets du jour', () => {
  it('montre les mesures à objectif, sinon la pilote', () => {
    expect(montrees(projet([chapitres(7), temps(60)])).map((m) => m.cle)).toEqual(['nombre:chapitres', 'temps']);
    expect(montrees(projet([chapitres(null), temps(null)])).map((m) => m.cle)).toEqual(['nombre:chapitres']);
  });

  it('dit le reste du jour ou le total de la période', () => {
    const p = projet([]);
    expect(periodeDe(p, chapitres(7, { [AUJ]: 3 }), AUJ)).toBe('Reste 4 ch. sur 7 ch.');
    expect(periodeDe(p, chapitres(3, { [AUJ]: 3 }), AUJ)).toBe('✓ 3 ch. atteint');
    // La semaine est coupée au début du projet (1er janvier).
    expect(periodeDe(p, chapitres(20, { [LUNDI]: 9, '2027-01-01': 2, [AUJ]: 3 }, { periode: 'semaine' }), AUJ)).toBe('Semaine : 5 ch. sur 20 ch.');
    expect(periodeDe(p, chapitres(null), AUJ)).toBe('Chaque jour, sans cible');
  });
});

describe('le mois', () => {
  const buts = (m: Mesure) => butsDuJour([projet([m])], AUJ);

  it('remplit la case : plein, commencé ou vide', () => {
    const rien = { chapitres: null, temps: null };
    expect(caseBible(carte({ [AUJ]: 3 }), carte({}), rien, AUJ)).toMatchObject({ niveau: 'plein', part: null, texte: '3 ch' });
    expect(caseBible(carte({}), carte({ [AUJ]: 600 }), rien, AUJ)).toMatchObject({ niveau: 'plein', texte: '10′' });
    expect(caseBible(carte({}), carte({}), rien, AUJ)).toMatchObject({ niveau: 'vide', texte: '' });
    expect(caseBible(carte({ [AUJ]: 3 }), carte({}), buts(chapitres(6, { [AUJ]: 3 })), AUJ)).toMatchObject({ niveau: 'partiel', part: 0.5 });
    expect(caseBible(carte({ [AUJ]: 6 }), carte({}), buts(chapitres(6, { [AUJ]: 6 })), AUJ)).toMatchObject({ niveau: 'plein', part: 1 });
  });

  it('totalise le mois et les jours lus', () => {
    expect(bilanMoisBible(carte({ '2026-12-31': 9, '2027-01-01': 2, [AUJ]: 3 }), carte({ [AUJ]: 600 }), '2027-01', AUJ))
      .toEqual({ chapitres: 5, secondes: 600, jours: 2, sur: 2 });
  });

  it('complétude : la moyenne des pilotes, cible du mois par la règle de trois', () => {
    const p = projet([chapitres(1, { '2027-01-01': 2, [AUJ]: 3 }), temps(60, { [AUJ]: 930 }, { pilote: true })]);
    const c = completion(p, '2027-01')!;
    expect(c.parts.map((x) => [x.fait, x.cible])).toEqual([[5, 31], [930, 1860]]);
    expect(c.pct).toBe(33); // (16 % + 50 %) / 2
    expect(detailMois(c.parts)).toBe('5 ch. sur 31 ch. · 16 min sur 31 min');
  });

  it('seule la pilote compte, plafonnée à 100 %', () => {
    const c = completion(projet([chapitres(10, { [AUJ]: 40 }, { periode: 'mois' }), temps(3600)]), '2027-01')!;
    expect(c.pct).toBe(100);
    expect(c.parts).toHaveLength(1);
  });

  it('sans cible : le fait du mois, sans pourcentage ; hors du mois : rien', () => {
    const c = completion(projet([chapitres(null, { [AUJ]: 3 })]), '2027-01')!;
    expect([c.pct, detailMois(c.parts)]).toEqual([null, '3 ch. ce mois, sans cible']);
    expect(completion(projet([chapitres(7)]), '2026-12')).toBeNull();
  });
});
