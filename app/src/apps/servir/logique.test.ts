import { describe, expect, it } from 'vitest';
import { ajouter, chiffresVides, choixDuSoir, duree, enAttente, entonnoir, etapeEnVue, initiale, lienWhatsApp, nombreSaisi, parEtape, parProchainPas, quandCourt, sousTitre, trierEpisodes, typeEpisode } from './logique.ts';
import type { Episode, Personne } from './modele.ts';

const auj = '2026-12-23';
const p = (id: string, x: Partial<Personne> = {}): Personne => ({ id, prenom: id, stade: 'recu', pas: '', quand: null, attend: null, question: '', prie: null, cree: id.charCodeAt(0), ...x });
const e = (id: string, x: Partial<Episode> = {}): Episode => ({ id, titre: id, genre: 'film', pour: '', etape: 0, prevu: null, lien: '', note: '', cree: id.charCodeAt(0), ...x });

describe('escalier', () => {
  const gens = [p('a'), p('b', { stade: 'repondu' }), p('c', { stade: 'discute' }), p('d', { stade: 'rencontre' })];
  it('compte les personnes arrivées là ou plus loin', () => {
    expect(entonnoir(gens, null).map((m) => m.n)).toEqual([4, 3, 2, 1]);
  });
  it('préfère le chiffre corrigé, garde le compte suivi à côté', () => {
    const m = entonnoir(gens, { ...chiffresVides(), recu: 40, rencontre: 0 });
    expect(m.map((x) => [x.n, x.suivi, x.corrige])).toEqual([[40, 4, true], [3, 3, false], [2, 2, false], [0, 1, true]]);
  });
  it('lit un nombre saisi, sinon suit les personnes', () => {
    expect([nombreSaisi('1 200'), nombreSaisi('0'), nombreSaisi(''), nombreSaisi('douze'), nombreSaisi('-3')]).toEqual([1200, 0, null, null, null]);
  });
});

describe('personnes', () => {
  it('met en tête qui attend depuis le plus longtemps', () => {
    expect(enAttente([p('a', { attend: '2026-12-22' }), p('b'), p('c', { attend: '2026-12-21' })]).map((x) => x.id)).toEqual(['c', 'a']);
    expect([duree(auj, auj), duree('2026-12-22', auj), duree('2026-12-21', auj)]).toEqual(['aujourd’hui', '1 jour', '2 jours']);
  });
  it('classe par prochain pas : une attente vaut aujourd’hui, sans date à la fin', () => {
    const l = parProchainPas([p('a'), p('b', { quand: '2026-12-26' }), p('c', { attend: '2026-12-20' }), p('d', { quand: '2026-12-20' })], auj);
    expect(l.map((x) => [x.p.id, x.quand])).toEqual([['d', '2026-12-20'], ['c', auj], ['b', '2026-12-26'], ['a', null]]);
  });
  it('dit le jour en peu de mots', () => {
    expect([auj, '2026-12-24', '2026-12-26', '2027-01-04', '2026-12-01'].map((j) => quandCourt(j, auj))).toEqual(['Auj.', 'Demain', 'Samedi', '4 janv. 2027', '1er déc.']);
    expect([sousTitre(p('a')), sousTitre(p('a', { attend: auj, question: 'Pourquoi ?' })), sousTitre(p('a', { pas: 'Café' }))]).toEqual(['Prochain pas à choisir', 'Répondre à sa question', 'Café']);
    expect([initiale(' élise'), initiale('')]).toEqual(['É', '?']);
  });
  it('propose pour ce soir ceux pour qui la prière est la plus ancienne, ou le choix du jour', () => {
    const gens = [p('a', { prie: '2026-12-22' }), p('b'), p('c', { prie: '2026-12-01' }), p('d', { prie: '2026-12-10' })];
    expect(choixDuSoir(gens, null, auj).map((x) => x.id)).toEqual(['b', 'c', 'd']);
    expect(choixDuSoir(gens, { jour: auj, ids: ['a', 'disparu'] }, auj).map((x) => x.id)).toEqual(['a']);
    expect(choixDuSoir(gens, { jour: '2026-12-22', ids: ['a'] }, auj)).toHaveLength(3);
    expect(choixDuSoir(gens, { jour: auj, ids: ['disparu'] }, auj)).toHaveLength(3);
  });
});

describe('épisodes', () => {
  const liste = [e('a', { etape: 3 }), e('b', { etape: 1 }), e('c', { etape: 2 }), e('d', { etape: 0, prevu: '2027-01-10' })];
  it('compte par étape et montre d’abord ce qui va sortir', () => {
    expect(parEtape(liste)).toEqual([1, 1, 1, 1]);
    expect(trierEpisodes(liste).map((x) => x.id)).toEqual(['d', 'c', 'b', 'a']);
    expect([etapeEnVue(liste), etapeEnVue([e('a', { etape: 3 })]), etapeEnVue([])]).toEqual([0, null, null]);
  });
  it('résume genre et état', () => {
    expect([e('a', { pour: 'campus' }), e('b', { prevu: '2027-01-10' }), e('c', { etape: 3, pour: 'campus', genre: 'quiz' }), e('d', { etape: 1 })].map((x) => typeEpisode(x, auj)))
      .toEqual(['Film · campus', 'Film · 10 janv. 2027', 'Quiz · en ligne', 'Film · écrit']);
  });
});

it('prépare un texte pour WhatsApp sans numéro', () => {
  expect(ajouter('  ', '« v »')).toBe('« v »');
  expect(ajouter('Salut\n', '« v »')).toBe('Salut\n\n« v »');
  expect(lienWhatsApp('Salut & à + tard')).toBe('https://wa.me/?text=Salut%20%26%20%C3%A0%20%2B%20tard');
});
