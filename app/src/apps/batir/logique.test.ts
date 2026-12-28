import { describe, expect, it } from 'vitest';
import { chemin, couper, dernierVecu, messageDe, motDeBrique, pasMontres, sousTitre, aTenir } from './chemin.ts';
import { badge, dansCombien, de, echeances, moisAvant, nomDe, nomsDe, titreDe, a, dans, pierres, pierresDuMois, prochaine, que, rangDeArche, suggestion } from './logique.ts';
import type { Date_, Moment, Promesse } from './modele.ts';
import { QUESTIONS } from './questions.ts';
import { SUGGESTIONS } from './suggestions.ts';

const AUJ = '2026-12-24';
const date = (jour: string, annuel: boolean, id = jour): Date_ => ({ id, titre: 't', jour, annuel, geste: '' });
const promesse = (id: string, p: Partial<Promesse> = {}): Promesse => ({ id, texte: 'Rendre le livre', cree: AUJ, reports: 0, ...p });
const moment = (id: string, p: Partial<Moment> = {}): Moment => ({ id, titre: id, detail: '', vecu: false, appris: '', cree: AUJ, ...p });

describe('le prénom', () => {
  it('s’appelle X tant qu’aucun prénom n’est donné', () => {
    expect(nomDe('  ')).toBe('X');
    expect(nomDe(' Aline ')).toBe('Aline');
  });
  it('élide « de » et « que »', () => {
    expect([que('X'), que('Aline'), que('Hélène'), de('Élie'), de('Yann')]).toEqual(['que X', 'qu’Aline', 'qu’Hélène', 'd’Élie', 'de Yann']);
  });
});

describe('les textes', () => {
  it('propose 40 questions, huit par thème, toutes différentes', () => {
    expect(QUESTIONS).toHaveLength(40);
    expect(new Set(QUESTIONS.map((q) => q.texte)).size).toBe(40);
    for (const t of ['coeur', 'foi', 'famille', 'argent', 'avenir']) expect(QUESTIONS.filter((q) => q.theme === t)).toHaveLength(8);
    expect(QUESTIONS[8]).toMatchObject({ n: 9, theme: 'foi' });
  });
  it('change de geste chaque jour et remplit le prénom', () => {
    expect(suggestion(AUJ, 0, 'Aline')).not.toBe(suggestion('2026-12-25', 0, 'Aline'));
    expect(suggestion(AUJ, 1, 'Aline')).toBe(suggestion('2026-12-25', 0, 'Aline'));
    for (let i = 0; i < SUGGESTIONS.length; i++) expect(suggestion(AUJ, i, 'Aline')).not.toMatch(/[{}]/);
  });
});

describe('les pierres', () => {
  it('compte gestes, promesses tenues, questions posées et moments vécus, par mois', () => {
    const toutes = pierres({
      gestes: [{ id: 'g', jour: AUJ, texte: 'a' }],
      promesses: [promesse('p', { tenue: AUJ }), promesse('q')],
      reponses: [{ n: 1, entendu: '', moi: '', posee: [AUJ, '2026-11-02'] }],
      moments: [moment('m', { vecu: true, jour: '2026-12-01' }), moment('n', { jour: '2027-01-01' })]
    });
    expect(pierresDuMois(toutes, '2026-12')).toHaveLength(4);
    expect(pierresDuMois(toutes, moisAvant('2026-12'))).toHaveLength(1);
    expect(moisAvant('2027-01')).toBe('2026-12');
  });
  it('pose depuis les deux rives, la clef en dernier', () => {
    expect([0, 12, 1, 11, 6].map((i) => rangDeArche(i))).toEqual([0, 1, 2, 3, 12]);
    expect(new Set(Array.from({ length: 13 }, (_, i) => rangDeArche(i))).size).toBe(13);
  });
});

describe('les dates', () => {
  it('reporte une date annuelle à l’an prochain, et laisse passer les autres', () => {
    expect(prochaine(date('1998-03-12', true), AUJ)).toBe('2027-03-12');
    expect(prochaine(date('1998-12-28', true), AUJ)).toBe('2026-12-28');
    expect(prochaine(date('2000-02-29', true), AUJ)).toBe('2027-02-28');
    expect(prochaine(date('2026-12-01', false), AUJ)).toBeNull();
  });
  it('trie par échéance, les passées à la fin', () => {
    const l = echeances([date('2026-12-01', false), date('1998-03-12', true), date('2026-12-28', false)], AUJ);
    expect(l.map((e) => e.date.id)).toEqual(['2026-12-28', '1998-03-12', '2026-12-01']);
    expect(l[2].passee).toBe(true);
  });
  it('écrit le jour du calendrier et le délai', () => {
    expect(badge('2026-12-28', AUJ)).toEqual({ haut: 'LUN', bas: 28 });
    expect(badge('2027-03-12', AUJ)).toEqual({ haut: 'MARS', bas: 12 });
    expect([dansCombien(AUJ, AUJ), dansCombien('2026-12-25', AUJ), dansCombien('2026-12-28', AUJ), dansCombien('2027-03-12', AUJ)]).toEqual(['Aujourd’hui', 'Demain', '4 jours', '']);
  });
});

describe('les promesses et les moments', () => {
  it('met la plus proche en premier, sans date à la fin', () => {
    const l = aTenir([promesse('sans'), promesse('tard', { jour: '2027-01-10' }), promesse('tot', { jour: '2026-12-25' }), promesse('faite', { tenue: AUJ })]);
    expect(l.map((p) => p.id)).toEqual(['tot', 'tard', 'sans']);
  });
  it('écrit la brique et le brouillon du message', () => {
    expect(motDeBrique(promesse('a', { jour: '2026-12-25' }), AUJ)).toBe('Demain');
    expect(motDeBrique(promesse('a', { texte: 'Relire son mémoire entier' }), AUJ)).toBe(couper('Relire son mémoire entier', 13));
    expect(messageDe(promesse('a', { jour: '2026-12-25' }), AUJ)).toBe('Je pense à ce que je t’ai promis pour vendredi 25 décembre : « Rendre le livre ».');
  });
  it('trace le chemin : vécus, prochain, ensuite', () => {
    const pas = chemin([moment('z'), moment('b', { jour: '2027-01-02' }), moment('a', { vecu: true, jour: '2026-12-06' }), moment('c', { jour: '2026-12-20' })], AUJ);
    expect(pas.map((p) => [p.moment.id, p.etat])).toEqual([['a', 'vecu'], ['c', 'prochain'], ['b', 'ensuite'], ['z', 'ensuite']]);
    expect(pas[1].aConfirmer).toBe(true);
    expect(dernierVecu(pas)?.id).toBe('a');
    expect(sousTitre(pas[0], AUJ)).toBe('6 déc.');
    expect(sousTitre(pas[2], AUJ)).toBe('2 janv. 2027');
  });
  it('ne montre que les trois derniers vécus, sauf sur demande', () => {
    const pas = chemin([1, 2, 3, 4, 5].map((i) => moment(`v${i}`, { vecu: true, jour: `2026-12-0${i}` })), AUJ);
    expect(pasMontres(pas, false).map((p) => p.rang)).toEqual([3, 4, 5]);
    expect(pasMontres(pas, true)).toHaveLength(5);
  });
});

describe('les noms des relations', () => {
  it('s’écrivent « X et Moi », comme il les donne', () => {
    expect(titreDe(' Le Fr Théodore ')).toBe('Le Fr Théodore et Moi');
    expect(titreDe('')).toBe('X et Moi');
  });
  it('se collent à plusieurs, sans vides, sans « et Moi » ni doublons', () => {
    expect(nomsDe('Le Fr Théodore et Moi\n\nLuc et moi\nluc\nElle et Moi', ['Elle'])).toEqual(['Le Fr Théodore', 'Luc']);
  });
});

describe('un nom avec « Le » au milieu d’une phrase', () => {
  it('se contracte : au, du, que le', () => {
    const nom = 'Le Fr Théodore';
    expect([dans(nom), a(nom), de(nom), que(nom)]).toEqual(['le Fr Théodore', 'au Fr Théodore', 'du Fr Théodore', 'que le Fr Théodore']);
    expect([a('Luc'), de('Aline'), a('Elle')]).toEqual(['à Luc', 'd’Aline', 'à Elle']);
  });
});
