import { describe, expect, it } from 'vitest';
import { aMaitriser, amiDuJour, annee, basculerJour, heureCourte, joursPries, niveau, prochaineRencontre, quand, rangSemaine } from './logique.ts';
import { masquer } from './masque.ts';
import { chercher } from './recherche.ts';
import { choisirScenarios } from './entrainement.ts';
import { QUESTIONS } from './contenu/questions.ts';
import { SCENARIOS } from './contenu/scenarios.ts';
import { VERSETS } from './contenu/versets.ts';
import type { AmiFiche, NoteFiche } from './modele.ts';

const ami = (id: string, x: Partial<AmiFiche> = {}): AmiFiche => ({ id, prenom: id, pas: '', jour: null, heure: '', faits: [], prie: [], cree: '2026-09-01', ...x });
const note = (x: Partial<NoteFiche> = {}): NoteFiche => ({ id: 'n', jour: '2026-12-20', question: null, texte: '', rencontre: false, ...x });
const J = '2026-12-22';
const ids = QUESTIONS.map((q) => q.id);

describe('prière', () => {
  it('compte les jours des trente derniers, sans doublon ni futur', () => {
    expect(joursPries(['2026-11-22', '2026-11-23', J, J, '2026-12-23'], J)).toBe(2);
  });
  it('se note et se reprend', () => {
    expect(basculerJour(['2026-12-21'], J)).toEqual(['2026-12-21', J]);
    expect(basculerJour([J], J)).toEqual([]);
  });
  it('propose le rendez-vous proche, puis celui qui attend le plus, puis personne', () => {
    const a = ami('a', { prie: ['2026-12-20'] });
    const b = ami('b', { prie: ['2026-12-01'] });
    const c = ami('c', { prie: ['2026-12-21'], jour: '2026-12-24' });
    expect(amiDuJour([a, b, c], J)?.id).toBe('c');
    expect(amiDuJour([a, b], J)?.id).toBe('b');
    expect(amiDuJour([ami('d', { prie: [J] })], J)).toBeNull();
    expect(amiDuJour([], J)).toBeNull();
  });
});

describe('rendez-vous', () => {
  it('prend le plus proche à venir', () => {
    const liste = [ami('passe', { jour: '2026-12-01' }), ami('tard', { jour: '2027-01-09' }), ami('tot', { jour: J, heure: '17:00' })];
    expect(prochaineRencontre(liste, J)?.id).toBe('tot');
    expect(prochaineRencontre([liste[0]], J)).toBeNull();
  });
  it('dit le jour et l’heure simplement', () => {
    expect([quand(J, J), quand('2026-12-23', J), quand('2026-12-24', J)]).toEqual(['aujourd’hui', 'demain', 'jeudi']);
    expect(quand('2027-01-09', J)).toMatch(/9 janv/);
    expect([heureCourte('17:00'), heureCourte('08:30'), heureCourte('')]).toEqual(['17 h', '8 h 30', '']);
  });
});

describe('progression', () => {
  it('monte d’un cran par jour différent, trois au plus', () => {
    expect(niveau({ fils: [J, J] }, 'fils')).toBe(1);
    expect(niveau({ fils: ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04'] }, 'fils')).toBe(3);
  });
  it('fait travailler la question la plus posée qui n’est pas prête', () => {
    const notes = [note({ question: 'croix' }), note({ question: 'croix' }), note({ question: 'bible' })];
    expect(aMaitriser(ids, {}, notes)).toBe('croix');
    expect(aMaitriser(ids, { croix: ['1', '2', '3'] }, notes)).toBe('bible');
    expect(aMaitriser(ids, {}, [])).toBe('fils');
  });
  it('compte l’année, une conversation primant sur la prière dans sa semaine', () => {
    const b = annee('2026', [note({ rencontre: true, jour: J }), note({ jour: J }), note({ rencontre: true, jour: '2025-03-01' })], [ami('a', { prie: ['2026-01-01', J] }), ami('b', { prie: [J] })]);
    expect(b).toMatchObject({ conversations: 1, amis: 2, joursDePriere: 2 });
    expect(b.semaines).toHaveLength(52);
    expect(b.semaines[0]).toBe('priere');
    expect(b.semaines[rangSemaine(J)]).toBe('rencontre');
    expect(rangSemaine('2026-12-31')).toBe(51);
  });
});

describe('prénoms masqués', () => {
  it('remplace les mots entiers seulement, accents compris', () => {
    expect(masquer('Thé avec Ali, puis alimentation chez ALI et Aïcha.', ['Ali', 'Aïcha', ''])).toBe('Thé avec •••, puis alimentation chez ••• et •••.');
    expect(masquer('rien', [])).toBe('rien');
  });
});

describe('contenu', () => {
  it('trouve une question par un mot, sans les accents', () => {
    expect(chercher('falsifiee', QUESTIONS).map((q) => q.id)).toEqual(['bible']);
    expect(chercher('Marie', QUESTIONS).map((q) => q.id)).toEqual(['fils', 'trinite']);
    expect(chercher('  ', QUESTIONS)).toEqual([]);
  });
  it('chaque question a ses versets et deux profils, chaque profil trois réponses dont une bonne', () => {
    for (const q of QUESTIONS) {
      expect(VERSETS[q.montre], q.id).toBeDefined();
      expect(SCENARIOS.filter((s) => s.question === q.id)).toHaveLength(2);
    }
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length);
    for (const s of SCENARIOS) {
      expect(s.options).toHaveLength(3);
      expect(s.options.filter((o) => o.bonne)).toHaveLength(1);
    }
  });
  it('compose une séance de cinq profils distincts, la question demandée d’abord', () => {
    for (let g = 0; g < 12; g++) {
      const s = choisirScenarios(SCENARIOS, {}, g, 'croix');
      expect(s.map((x) => x.question).slice(0, 2)).toEqual(['croix', 'croix']);
      expect(new Set(s.map((x) => x.id)).size).toBe(5);
    }
    const sans = choisirScenarios(SCENARIOS, { fils: ['1'] }, 0);
    expect(new Set(sans.map((x) => x.question)).size).toBe(5);
    expect(sans.map((x) => x.question)).not.toContain('fils');
  });
});
