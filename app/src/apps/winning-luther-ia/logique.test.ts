// Calculs purs de Winning - Luther IA : rythme, personnes, vagues, parcours, rapport.
import { describe, expect, it } from 'vitest';
import { aPrier, aVoir, attendus, cocher, compte, dernierePriere, faits, delier, lier, lundi, parEcheance, rythme, tenue } from './logique.ts';
import { ateliersDuMois, chemin, derniersMois, duMois, moisRestants, regularite } from './parcours.ts';
import { accorder, points, retirer, type Effets } from './rapport.ts';
import { finVague, invitation, resume, semaineVague, semainesVague, trier, vagueDans, vagueEnCours } from './rendezvous.ts';
import { REGLAGES, type Personne, type RendezVous, type Semaine } from './modele.ts';

const personne = (p: Partial<Personne>): Personne => ({ prenom: 'Sam', etape: 'interesse', suite: null, prie: null, cree: '2026-12-01', rapport: {}, ...p });
const rv = (r: Partial<RendezVous>): RendezVous => ({ sorte: 'tournoi', titre: '', jour: '2026-12-30', heure: '19:00', lieu: '', tenu: false, presents: null, places: 100, inscrits: 0, mentors: 0, ...r });

describe('le rythme de la semaine', () => {
  it('commence la semaine le lundi', () => {
    expect(lundi('2026-12-28')).toBe('2026-12-28');
    expect(lundi('2027-01-03')).toBe('2026-12-28');
  });

  it('coche et décoche d’un geste', () => {
    let s: Semaine = cocher({}, 'video', 0, '2026-12-28');
    s = cocher(s, 'video', 1, '2026-12-29');
    expect(compte(s, 'video')).toBe(2);
    expect(compte(cocher(s, 'video', 1, '2026-12-29'), 'video')).toBe(1);
    expect(compte(cocher(s, 'video', 0, '2026-12-29'), 'video')).toBe(0);
  });

  it('demande le mentorat seulement pendant une vague, et dit quand la semaine est tenue', () => {
    expect(rythme({}, REGLAGES, false).map((l) => l.geste)).toEqual(['video', 'linkedin', 'tournoi']);
    expect(attendus(rythme({}, REGLAGES, true))).toBe(5);
    const s: Semaine = { video: [{ jour: 'x' }, { jour: 'x' }, { jour: 'x' }], linkedin: [{ jour: 'x' }], tournoi: [{ jour: 'x' }] };
    const l = rythme(s, REGLAGES, false);
    expect(faits(l)).toBe(4);
    expect(tenue(l)).toBe(true);
    expect(tenue(rythme({}, REGLAGES, false))).toBe(false);
  });

  it('un tournoi tenu ne compte pas deux fois', () => {
    const main: Semaine = { tournoi: [{ jour: '2026-12-28' }] };
    const lie = lier(main, 'tournoi', 'r1', '2026-12-30');
    expect(compte(lie, 'tournoi')).toBe(1);
    expect(lier(lie, 'tournoi', 'r1', '2026-12-30')).toBe(lie);
    expect(compte(lier(lie, 'tournoi', 'r2', '2026-12-31'), 'tournoi')).toBe(2);
    expect(compte(delier(lie, 'tournoi', 'r1'), 'tournoi')).toBe(0);
  });
});

describe('les personnes', () => {
  const liste = [
    { id: 'a', v: personne({ prenom: 'Zoé', suite: { texte: 'Café', jour: '2027-01-02' }, prie: '2026-12-28' }) },
    { id: 'b', v: personne({ prenom: 'Ali' }) },
    { id: 'c', v: personne({ prenom: 'Max', suite: { texte: 'Jean', jour: '2026-12-20' }, prie: '2026-12-10' }) },
    { id: 'd', v: personne({ prenom: 'Léa', suite: { texte: 'Repas', jour: '2027-02-01' } }) }
  ];
  it('met les pas datés d’abord et ne retient que les sept jours', () => {
    expect(parEcheance(liste).map((p) => p.id)).toEqual(['c', 'a', 'd', 'b']);
    expect(aVoir(liste, '2026-12-28').map((p) => p.id)).toEqual(['c', 'a']);
  });
  it('propose de prier d’abord pour ceux qu’on a le moins portés', () => {
    expect(aPrier(liste, '2026-12-28').map((p) => p.id)).toEqual(['b', 'd', 'c']);
    expect(dernierePriere(liste[0].v, '2026-12-28')).toBe('Prié aujourd’hui');
    expect(dernierePriere(liste[2].v, '2026-12-11')).toBe('Prié hier');
    expect(dernierePriere(liste[1].v, '2026-12-28')).toBe('Pas encore prié');
  });
  it('compte le chemin de façon cumulative', () => {
    expect(chemin([personne({ etape: 'cru' }), personne({ etape: 'ami' })]).map((e) => e.n)).toEqual([2, 2, 2, 1, 1]);
  });
});

describe('les rendez-vous', () => {
  it('une vague dure trois mois, une rencontre par semaine', () => {
    expect(finVague('2027-01-04')).toBe('2027-04-03');
    expect(finVague('2026-11-30')).toBe('2027-02-28');
    expect(semainesVague('2027-01-04')).toBe(13);
    expect(semaineVague('2027-01-04', '2027-01-18')).toBe(3);
    const v = rv({ sorte: 'vague', jour: '2027-01-06' });
    expect(vagueEnCours(v, '2027-01-06')).toBe(true);
    expect(vagueEnCours(v, '2027-05-01')).toBe(false);
    expect(vagueDans([v], '2027-01-04')).toBe(true);
    expect(vagueDans([v], '2026-12-28')).toBe(false);
  });
  it('sépare à venir et passés, et dit ce qui reste à confirmer', () => {
    const l = [{ id: 'a', v: rv({ jour: '2027-01-06' }) }, { id: 'b', v: rv({ jour: '2026-12-20' }) }, { id: 'c', v: rv({ jour: '2026-12-28', tenu: true, presents: 1 }) }];
    const t = trier(l, '2026-12-28');
    expect(t.avenir.map((x) => x.id)).toEqual(['a']);
    expect(t.passes.map((x) => x.id)).toEqual(['c', 'b']);
    expect(resume(l[1].v, '2026-12-28')).toContain('à confirmer');
    expect(resume(l[2].v, '2026-12-28')).toContain('1 présent');
  });
  it('écrit une invitation en bon français', () => {
    expect(invitation(rv({ lieu: 'Local 12' }))).toBe('Salut ! Je t’invite au tournoi IA de la semaine, en direct, mercredi 30 décembre à 19 h.\nLocal 12\nÉtudie mieux, crée plus, fais-toi embaucher. Tu viens ?');
    expect(invitation(rv({ sorte: 'atelier', titre: 'CV et IA', heure: null }))).toContain('à un atelier gratuit « CV et IA », mercredi 30 décembre.');
    expect(invitation(rv({ sorte: 'vague' }))).toContain('au mentorat Luther AI');
  });
});

describe('le parcours', () => {
  it('compte les mois', () => {
    expect(derniersMois('2027-02', 3)).toEqual(['2026-12', '2027-01', '2027-02']);
    expect(moisRestants('2026-12-28', '2028-01-01')).toBe(13);
    expect(moisRestants('2028-03-01', '2028-01-01')).toBe(0);
  });
  it('compte les gestes, les ateliers et les semaines tenues', () => {
    const tenueS: Semaine = { video: [{ jour: '2026-12-21' }, { jour: '2026-12-22' }], linkedin: [{ jour: '2026-12-22' }], tournoi: [{ jour: '2026-11-30' }] };
    expect(duMois([tenueS], 'video', '2026-12')).toBe(2);
    expect(duMois([tenueS], 'tournoi', '2026-12')).toBe(0);
    expect(ateliersDuMois([rv({ sorte: 'atelier', tenu: true }), rv({ sorte: 'atelier' })], '2026-12')).toBe(1);
    const suite = regularite(new Map([['2026-12-21', tenueS]]), [], REGLAGES, '2026-12-28', 3);
    expect(suite.map((s) => s.tenue)).toEqual([false, true, false]);
  });
});

describe('le rapport', () => {
  const monde = () => {
    const ecrits: string[] = [], effaces: string[] = [];
    const effets: Effets = { ecrire: (p) => { ecrits.push(p); return `s${ecrits.length}`; }, effacer: (s) => { effaces.push(s); } };
    return { ecrits, effaces, effets };
  };
  it('compte une seule fois par personne, et se corrige avec l’étape', () => {
    const m = monde();
    expect(points(accorder({}, 'ami', m.effets))).toEqual([]);
    let c = accorder({}, 'cru', m.effets);
    expect(m.ecrits).toEqual(['EVANG', 'ÂMES']);
    c = accorder(c, 'cru', m.effets);
    expect(m.ecrits).toHaveLength(2);
    c = accorder(c, 'evangile', m.effets);
    expect(m.effaces).toEqual(['s2']);
    c = accorder(c, 'ami', m.effets);
    expect(m.effaces).toEqual(['s2', 's1']);
    expect(c).toEqual({});
  });
  it('ne recrée pas ce qui a été retiré à la main', () => {
    const m = monde();
    const c = retirer(accorder({}, 'evangile', m.effets), m.effets.effacer);
    expect(c).toEqual({ evang: null });
    expect(points(accorder(c, 'cru', m.effets))).toEqual(['ÂMES']);
  });
  it('réessaie si le point n’était pas relié', () => {
    expect(accorder({}, 'evangile', { ecrire: () => null, effacer: () => {} })).toEqual({});
  });
});
