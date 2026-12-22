import { describe, expect, it } from 'vitest';
import { libelleJour, libelleSemaine } from './dates.ts';
import { aBenir, aPreparer, annees, avancement, bilan, borner, filDe, jardin, titreGeste } from './logique.ts';
import { ecrireMontant, lireMontant, montantVu } from './montant.ts';
import { initiale, type Geste } from './modele.ts';
import { MAX_GRANDS, MAX_PETITS, placer } from './orbite.ts';

const g = (id: string, jour: string, autres: Partial<Geste> = {}): Geste =>
  ({ id, jour, pour: 'a', quoi: 'repas', fait: false, cents: null, precision: '', note: null, ...autres });
const AUJ = '2026-12-22';

describe('montants en cents', () => {
  it('lit les saisies à la française', () => {
    expect(lireMontant('20')).toBe(2000);
    expect(lireMontant('12,50')).toBe(1250);
    expect(lireMontant('1 200 $')).toBe(120000);
    expect(lireMontant('0,29')).toBe(29);
    for (const faux of ['', 'abc', '-3', '0', '1,234']) expect(lireMontant(faux)).toBeNull();
  });
  it('écrit et masque', () => {
    expect(ecrireMontant(2000)).toBe('20 $');
    expect(ecrireMontant(1250).replace(/\s/g, ' ')).toBe('12,50 $');
    expect(montantVu(2000, false)).toBe('•••• $');
  });
});

describe('dates', () => {
  it('nomme la semaine, même à cheval sur deux mois', () => {
    expect(libelleSemaine(AUJ)).toBe('Semaine du 21 au 27 décembre');
    expect(libelleSemaine('2026-12-30')).toBe('Semaine du 28 décembre au 3 janvier');
  });
  it('dit le jour vu d’aujourd’hui', () => {
    expect(libelleJour(AUJ, AUJ)).toBe('aujourd’hui');
    expect(libelleJour('2026-12-23', AUJ)).toBe('demain');
    expect(libelleJour('2026-12-24', AUJ)).toBe('jeudi');
    expect(libelleJour('2027-01-01', AUJ)).toContain('1er');
  });
});

describe('la semaine et le fil', () => {
  const liste = [
    g('1', '2026-12-24', { pour: 'b' }), g('2', '2026-12-18'), g('3', '2027-01-05'), g('4', '2026-12-23', { pour: 'b' }),
    g('5', '2026-12-01', { fait: true, cents: 2000 }), g('6', '2025-03-01', { fait: true, pour: null })
  ];
  it('garde les retards et sépare la suite', () => {
    const { semaine, plusTard } = aPreparer(liste, AUJ);
    expect(semaine.map((x) => x.id)).toEqual(['2', '4', '1']);
    expect(plusTard.map((x) => x.id)).toEqual(['3']);
    expect(aBenir(semaine)).toEqual(['a', 'b']);
  });
  it('donne le fil d’une personne', () => {
    const f = filDe(liste, 'a');
    expect(f.passes.map((x) => x.id)).toEqual(['5']);
    expect(f.avenir.map((x) => x.id)).toEqual(['2', '3']);
  });
  it('plante le jardin avec les gestes faits', () => {
    const mois = jardin(liste, '2026');
    expect(mois[11].map((x) => x.id)).toEqual(['5']);
    expect(bilan(mois)).toEqual({ gestes: 1, personnes: 1, cents: 2000 });
    expect(annees(liste, AUJ)).toEqual(['2025', '2026']);
  });
  it('titre les gestes', () => {
    expect(titreGeste({ quoi: 'repas', precision: '' }, 'Léa')).toBe('Inviter Léa');
    expect(titreGeste({ quoi: 'service', precision: 'Déneiger' }, 'Léa')).toBe('Déneiger · Léa');
    expect(titreGeste({ quoi: 'mot', precision: '' }, null)).toBe('Écrire à quelqu’un');
    expect(initiale(' élie')).toBe('É');
  });
});

describe('projets et orbite', () => {
  it('avance par le compteur, sinon par les étapes', () => {
    const base = { id: 'p', titre: 't', pour: '', jour: null, budget: null, depense: null };
    const etapes = [{ id: 'e', titre: 'x', fait: true }, { id: 'f', titre: 'y', fait: false }];
    expect(avancement({ ...base, etapes, compteur: null })).toEqual({ fait: 1, total: 2 });
    expect(avancement({ ...base, etapes, compteur: { forme: 'table', libelle: 'Places', total: 12, fait: 9 } })).toEqual({ fait: 9, total: 12 });
    expect(borner(15, 0, 12)).toBe(12);
    expect(borner(Number.NaN, 1, 500)).toBe(1);
  });
  it('place tout le monde dans le cadre, sans dépasser', () => {
    const ids = Array.from({ length: 20 }, (_, i) => String(i));
    const places = placer(ids, ids);
    expect(places).toHaveLength(MAX_GRANDS + MAX_PETITS);
    for (const p of places) {
      expect(p.x).toBeGreaterThanOrEqual(28);
      expect(p.x).toBeLessThanOrEqual(364);
      expect(p.y).toBeGreaterThanOrEqual(28);
      expect(p.y).toBeLessThanOrEqual(324);
    }
    expect(placer([], [])).toEqual([]);
  });
});
