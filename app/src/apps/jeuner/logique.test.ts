import { describe, expect, it } from 'vitest';
import { ajouterMois, dans, heure } from './dates.ts';
import { avancement, duJour, etapes, etat, moments, prie, prochain, prochainMoment, ranger, refus, semaine, serie } from './logique.ts';
import { DUREE_MAX, FORMES, type Jeune, type Projet } from './modele.ts';
import { sentier, surArc } from './geometrie.ts';
import { versetDu } from './versets.ts';

const jeune = (jour: string, extra: Partial<Jeune> = {}): Jeune => ({ id: jour, jour, etape: 'Demander', rompu: null, prieres: [], ...extra });
const projet = (id: string, jours: string[], extra: Partial<Projet> = {}): Projet =>
  ({ id, intention: id, forme: '18h', avec: '', creeLe: '2026-12-01', jeunes: jours.map((j) => jeune(j)), exauce: null, ...extra });

describe('bornes', () => {
  it('aucune forme ne dépasse 12 heures', () => {
    for (const f of Object.values(FORMES)) expect(f.fin - f.debut).toBeLessThanOrEqual(DUREE_MAX);
  });
  it('limite une série à 8 dates', () => {
    expect(serie('2026-12-22', 'une', 5)).toEqual(['2026-12-22']);
    expect(serie('2026-12-22', 'semaine', 3)).toEqual(['2026-12-22', '2026-12-29', '2027-01-05']);
    expect(serie('2026-12-22', 'mois', 40)).toHaveLength(8);
  });
  it('un seul jeûne par jour, jamais dans le passé', () => {
    expect(refus(['2026-12-22'], ['2026-12-22'], '2026-12-22')).toMatch(/Un seul/);
    expect(refus([], ['2026-12-21'], '2026-12-22')).toMatch(/à venir/);
    expect(refus([], ['2026-12-22'], '2026-12-22')).toBeNull();
  });
  it('pas plus de 3 jours sur 7', () => {
    expect(refus(['2026-12-22', '2026-12-23'], ['2026-12-24'], '2026-12-22')).toBeNull();
    expect(refus(['2026-12-22', '2026-12-23', '2026-12-24'], ['2026-12-28'], '2026-12-22')).toMatch(/3 jours/);
    expect(refus(['2026-12-22', '2026-12-23', '2026-12-24'], ['2026-12-29'], '2026-12-22')).toBeNull();
    expect(refus(['2026-12-26', '2026-12-27', '2026-12-28'], ['2026-12-23'], '2026-12-22')).toMatch(/3 jours/);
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
  it('suit la journée', () => {
    expect(moments('repas')).toHaveLength(1);
    expect(prochainMoment('18h', 640)?.minutes).toBe(720);
    expect(prochainMoment('18h', 1100)).toBeNull();
    expect(avancement('18h', 12 * 60)).toBe(0.5);
    expect(avancement('18h', 0)).toBe(0);
    expect(prie(jeune('2026-12-22', { prieres: [400] }), moments('18h')[0])).toBe(true);
    expect(prie(jeune('2026-12-22', { prieres: [400] }), moments('18h')[1])).toBe(false);
  });
});

describe('dessins et versets', () => {
  it('pose les étapes sur le sentier, de bas en haut, dans le cadre', () => {
    for (const n of [1, 2, 5, 8]) {
      const s = sentier(n);
      expect(s.noeuds).toHaveLength(n);
      for (const [i, p] of s.noeuds.entries()) {
        expect(p.y).toBeLessThan(s.hauteur);
        if (i) expect(p.y).toBeLessThan(s.noeuds[i - 1].y);
      }
    }
  });
  it('dessine l’arc de gauche à droite', () => {
    expect(surArc(0, 100, 100, 50)).toEqual({ x: 50, y: 100 });
    expect(surArc(0.5, 100, 100, 50)).toEqual({ x: 100, y: 50 });
    expect(surArc(1, 100, 100, 50)).toEqual({ x: 150, y: 100 });
  });
  it('change de verset avec le moment', () => {
    expect(versetDu('2026-12-22', 6 * 60).ref).not.toBe(versetDu('2026-12-22', 12 * 60).ref);
  });
});
