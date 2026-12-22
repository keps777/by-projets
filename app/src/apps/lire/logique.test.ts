import { describe, expect, it } from 'vitest';
import {
  chiffresDeLAnnee, chronoTexte, creneauActuel, creneaux, duree, ecartObjectif, finiLe, finPrevue, pageDe, planCinqMinutes, relue, nouvelleNote,
  aRelire, retraitPages, rythmeDuLivre, seancesDe, serie, statutDe, tempsDuLivre, vitesse, type Seance
} from './logique.ts';

const s = (jour: string, livres: Record<string, number>, temps = 0, pages = 0): Seance => ({ id: jour, jour, cree: `${jour}T10:00:00Z`, temps, livres, pages });

describe('pages d’un livre', () => {
  it('lit les saisies comme le rapport : livre, temps, pages sans livre', () => {
    const r = seancesDe(
      [{ id: 'b', jour: '2026-12-02', created_at: '2' }, { id: 'a', jour: '2026-12-01', created_at: '1' }],
      [{ saisie_id: 'a', cle: 'livre:x', valeur_num: 8 }, { saisie_id: 'a', cle: 'temps', valeur_num: 600 }, { saisie_id: 'b', cle: 'nombre:pages', valeur_num: 4 }, { saisie_id: 'z', cle: 'livre:x', valeur_num: 99 }]
    );
    expect(r.map((x) => x.id)).toEqual(['a', 'b']);
    expect(r[0]).toMatchObject({ temps: 600, livres: { x: 8 } });
    expect(r[1].pages).toBe(4);
  });
  it('page atteinte = pages d’avant le suivi + lectures ; statut ; jour de fin', () => {
    const seances = [s('2026-12-01', { x: 10 }), s('2026-12-03', { x: 11, y: 5 })];
    const livre = { id: 'x', depart: 45, total: 66, actif: true };
    expect(pageDe(livre, seances)).toBe(66);
    expect(statutDe(livre, 66)).toBe('fini');
    expect(statutDe(livre, 65)).toBe('encours');
    expect(statutDe({ total: null, actif: false }, 900)).toBe('cote');
    expect(finiLe(livre, seances)).toBe('2026-12-03');
    expect(finiLe({ ...livre, depart: 66 }, seances)).toBeNull();
  });
  it('rythme sur deux semaines et fin prévue', () => {
    const seances = [s('2026-11-01', { x: 100 }), s('2026-12-13', { x: 30 }), s('2026-12-22', { x: 10 })];
    expect(rythmeDuLivre('x', seances, '2026-12-22')).toBe(4);
    expect(finPrevue(10, 4, '2026-12-22')).toBe('2026-12-25');
    expect(rythmeDuLivre('y', seances, '2026-12-22')).toBeNull();
    // Une seule grosse lecture du jour ne fait pas un rythme de 30 pages par jour.
    expect(rythmeDuLivre('x', [s('2026-12-22', { x: 30 })], '2026-12-22')).toBe(10);
  });
  it('vitesse seulement avec assez de temps chronométré', () => {
    expect(vitesse([s('2026-12-01', { x: 4 }, 300)])).toBeNull();
    expect(vitesse([s('2026-12-01', { x: 20 }, 1800), s('2026-12-02', { x: 50 })])).toBe(40);
    expect(tempsDuLivre('x', [s('2026-12-01', { x: 10, y: 30 }, 1200)])).toBe(300);
  });
  it('corriger à la baisse retire des dernières séances puis des pages d’avant', () => {
    const seances = [s('2026-12-01', { x: 10 }), s('2026-12-02', { x: 5 })];
    expect(retraitPages('x', seances, 8)).toEqual({ modifs: [{ saisie: '2026-12-02', reste: 0 }, { saisie: '2026-12-01', reste: 7 }], surDepart: 0 });
    expect(retraitPages('x', seances, 20).surDepart).toBe(5);
  });
});

describe('année', () => {
  it('série, chiffres et écart à l’objectif', () => {
    expect(serie(new Set(['2026-12-20', '2026-12-21']), '2026-12-22')).toBe(2);
    expect(serie(new Set(['2026-12-20']), '2026-12-22')).toBe(0);
    const a = chiffresDeLAnnee('2026', [s('2025-12-31', { x: 9 }), s('2026-12-21', { x: 12 }, 600, 3)], ['2026-12-21', '2025-01-01', null], '2026-12-22');
    expect(a).toMatchObject({ pages: 15, secondes: 600, jours: 1, finis: 1 });
    expect(a.semaines).toHaveLength(12);
    expect(a.semaines.at(-1)).toEqual({ lundi: '2026-12-21', pages: 15 });
    expect(ecartObjectif(24, 24, '2026-12-31')).toBe(0);
    expect(ecartObjectif(5, 24, '2026-07-01')).toBe(-6);
  });
});

describe('relecture espacée', () => {
  it('une note revient le lendemain, puis de moins en moins souvent', () => {
    let n = nouvelleNote({ livre: 'x', type: 'idee', texte: ' Aimer est une décision. ' }, '2026-12-01');
    expect(n).toMatchObject({ texte: 'Aimer est une décision.', prochain: '2026-12-02', rang: 0, page: null });
    expect(aRelire([n], '2026-12-01')).toHaveLength(0);
    n = relue(n, true, '2026-12-02');
    expect(n.prochain).toBe('2026-12-05');
    n = relue(n, true, '2026-12-05');
    expect(n.prochain).toBe('2026-12-12');
    n = relue(n, false, '2026-12-12');
    expect(n).toMatchObject({ rang: 0, prochain: '2026-12-13' });
    for (let i = 0; i < 20; i++) n = relue(n, true, '2026-12-13');
    expect(n.prochain).toBe('2027-06-11');
  });
});

describe('projets de lecture', () => {
  it('un livre toutes les n semaines ; en retard, en cours, à venir', () => {
    const p = { titre: 'P', but: '', semaines: 2, debut: '2026-12-01', livres: ['a', 'b', null] };
    const c = creneaux(p, (r) => r === 'a', '2026-12-30');
    expect(c.map((x) => x.etat)).toEqual(['fait', 'retard', 'courant']);
    expect(c[0]).toMatchObject({ debut: '2026-12-01', fin: '2026-12-14' });
    expect(creneauActuel(c)?.i).toBe(1);
    expect(creneauActuel(creneaux(p, () => false, '2026-11-01'))?.i).toBe(0);
  });
});

describe('enseigner en cinq minutes', () => {
  it('300 secondes, avec la synthèse puis les notes', () => {
    const plan = planCinqMinutes('Titre', { phrase: 'La phrase.', idees: ['Une', '', 'Deux'], acte: 'Agir.', pour: '', le: '2026-12-01', prochain: null, rang: 0 }, [{ type: 'citation', texte: '« C »' }], 'Pourquoi ?');
    expect(plan.at(-1)!.a).toBe(300);
    expect(plan[0].texte).toBe('Pourquoi ?');
    expect(plan[1].texte).toBe('La phrase.');
    expect(plan.map((p) => p.texte)).toEqual(expect.arrayContaining(['Une', 'Deux', '« C »', 'Agir.']));
  });
  it('durées écrites', () => {
    expect(duree(45)).toBe('45 s');
    expect(duree(1500)).toBe('25 min');
    expect(duree(7500)).toBe('2 h 05');
    expect(chronoTexte(65)).toBe('01:05');
    expect(chronoTexte(3725)).toBe('1:02:05');
  });
});
