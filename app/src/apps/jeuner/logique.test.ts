import { describe, expect, it } from 'vitest';
import { ajouterMois, dans, heure } from './dates.ts';
import { aVenir, duJour, etapes, etat, figer, plein, pris, prochain, ranger, refus, semaine, serie, type Pris } from './logique.ts';
import { DUREE_MAX, estNourriture, FORMES, type Forme, type Jeune, type Projet } from './modele.ts';

const jeune = (jour: string, extra: Partial<Jeune> = {}): Jeune => ({ id: jour, jour, etape: 'Demander', rompu: null, prieres: [], ...extra });
const projet = (id: string, jours: string[], extra: Partial<Projet> = {}): Projet =>
  ({ id, intention: id, forme: '18h', avec: '', creeLe: '2026-12-01', jeunes: jours.map((j) => jeune(j)), exauce: null, ...extra });
const deja = (jours: string[]): Pris => ({ occupes: jours, nourriture: jours });
const non = (jours: string[], nouveaux: string[], forme: Forme = '18h', minutes = 0) => refus(deja(jours), nouveaux, '2026-12-22', forme, minutes);

describe('bornes', () => {
  it('aucun jeûne de nourriture ne dépasse 12 heures', () => {
    for (const [f, d] of Object.entries(FORMES)) if (estNourriture(f as Forme)) expect(d.fin - d.debut).toBeLessThanOrEqual(DUREE_MAX);
  });
  it('limite une série à 8 dates, et un jeûne à 8 jours', () => {
    expect(serie('2026-12-22', 'une', 5)).toEqual(['2026-12-22']);
    expect(serie('2026-12-22', 'semaine', 3)).toEqual(['2026-12-22', '2026-12-29', '2027-01-05']);
    expect(serie('2026-12-22', 'mois', 40)).toHaveLength(8);
    expect(plein(projet('a', Array.from({ length: 7 }, (_, i) => `2027-01-0${i + 1}`)))).toBeNull();
    expect(plein(projet('a', Array.from({ length: 8 }, (_, i) => `2027-01-0${i + 1}`)))).toMatch(/8 jours/);
  });
  it('garde le quantième d’une série mensuelle à travers les mois et les années', () => {
    expect(serie('2026-12-31', 'mois', 4)).toEqual(['2026-12-31', '2027-01-31', '2027-02-28', '2027-03-31']);
  });
  it('un seul jeûne par jour, jamais dans le passé', () => {
    expect(non(['2026-12-22'], ['2026-12-22'])).toMatch(/Un seul/);
    expect(non([], ['2026-12-21'])).toMatch(/à venir/);
    expect(non([], ['2026-12-22'])).toBeNull();
    expect(refus({ occupes: ['2026-12-23'], nourriture: [] }, ['2026-12-23'], '2026-12-22', 'autre')).toMatch(/Un seul/);
  });
  it('pas plus de 3 jours sur 7', () => {
    expect(non(['2026-12-22', '2026-12-23'], ['2026-12-24'])).toBeNull();
    expect(non(['2026-12-22', '2026-12-23', '2026-12-24'], ['2026-12-28'])).toMatch(/3 jours/);
    expect(non(['2026-12-22', '2026-12-23', '2026-12-24'], ['2026-12-29'])).toBeNull();
    expect(non(['2026-12-26', '2026-12-27', '2026-12-28'], ['2026-12-23'])).toMatch(/3 jours/);
  });
  it('les jeûnes d’autre chose ne comptent pas dans les 3 sur 7', () => {
    const p = [projet('e', ['2026-12-22', '2026-12-23', '2026-12-24'], { forme: 'autre' })];
    expect(refus(pris(p), ['2026-12-25'], '2026-12-22', '18h')).toBeNull();
    expect(refus(deja(['2026-12-22', '2026-12-23', '2026-12-24']), ['2026-12-25'], '2026-12-22', 'autre')).toBeNull();
  });
  it('compte un jour de nourriture retiré après avoir été vécu', () => {
    const d = pris([projet('a', ['2026-12-23'])], ['2026-12-20', '2026-12-21']);
    expect(refus(d, ['2026-12-24'], '2026-12-22', 'repas')).toMatch(/3 jours/);
    expect(refus(d, ['2026-12-24'], '2026-12-22', 'autre')).toBeNull();
  });
  it('ne prévoit pas pour aujourd’hui quand l’heure de fin est passée', () => {
    expect(non([], ['2026-12-22'], '15h', 14 * 60)).toBeNull();
    expect(non([], ['2026-12-22'], '15h', 15 * 60)).toMatch(/tard/);
    expect(non([], ['2026-12-23'], '15h', 23 * 60)).toBeNull();
  });
});

describe('changement de forme', () => {
  const p = projet('a', ['2026-12-15', '2026-12-22', '2026-12-29'], { forme: 'autre' });
  it('les jours passés ou commencés gardent leur forme, les autres suivent', () => {
    expect(figer(p.jeunes, 'autre', '2026-12-22', 10 * 60).map((j) => j.forme)).toEqual(['autre', 'autre', undefined]);
    expect(figer(p.jeunes, 'autre', '2026-12-22', 3 * 60).map((j) => j.forme)).toEqual(['autre', undefined, undefined]);
    expect(aVenir(p, '2026-12-22', 10 * 60).map((j) => j.jour)).toEqual(['2026-12-29']);
  });
  it('la forme gardée d’un jour compte dans les bornes', () => {
    const q = projet('q', [], { forme: 'autre', jeunes: [jeune('2026-12-21', { forme: '18h' }), jeune('2026-12-23')] });
    expect(pris([q]).nourriture).toEqual(['2026-12-21']);
    expect(pris([q]).occupes).toEqual(['2026-12-21', '2026-12-23']);
  });
});

describe('dates', () => {
  it('ramène à la fin du mois', () => expect(ajouterMois('2027-01-31', 1)).toBe('2027-02-28'));
  it('écrit les heures', () => {
    expect(heure(372)).toBe('6 h 12');
    expect(dans(80)).toBe('dans 1 h 20');
    expect(dans(12)).toBe('dans 12 min');
  });
  it('compte les semaines de 0 à 51', () => {
    expect(semaine('2026-01-01')).toBe(0);
    expect(semaine('2026-12-31')).toBe(51);
  });
});

describe('le jour et le chemin', () => {
  const ps = [projet('a', ['2026-12-29', '2026-12-22']), projet('b', ['2026-12-25']), projet('c', [], { exauce: { jour: '2026-10-03', mot: '' } })];
  it('trouve le jeûne du jour et le prochain', () => {
    expect(duJour(ps, '2026-12-22')).toMatchObject({ rang: 1, projet: { id: 'a' } });
    expect(prochain(ps, '2026-12-22')?.projet.id).toBe('b');
  });
  it('montre encore les jours gardés d’une prière exaucée', () => {
    expect(prochain([projet('x', ['2026-12-30'], { exauce: { jour: '2026-12-22', mot: '' } })], '2026-12-22')?.projet.id).toBe('x');
  });
  it('range en cours puis exaucés', () => {
    const r = ranger(ps, '2026-12-23');
    expect(r.enCours.map((p) => p.id)).toEqual(['b', 'a']);
    expect(r.exauces.map((p) => p.id)).toEqual(['c']);
  });
  it('donne l’état d’une date', () => {
    expect(etat(jeune('2026-12-21'), '2026-12-22')).toBe('passe');
    expect(etat(jeune('2026-12-22'), '2026-12-22')).toBe('auj');
    expect(etat(jeune('2026-12-23'), '2026-12-22')).toBe('avenir');
    expect(etat(jeune('2026-12-22', { rompu: { jour: '2026-12-22', minutes: 900 } }), '2026-12-22')).toBe('vecu');
  });
  it('nomme les étapes', () => {
    expect(etapes(1)).toEqual(['Demander']);
    expect(etapes(5)).toEqual(['Demander', 'Écouter', 'Confier', 'Discerner', 'Rendre grâce']);
  });
});
