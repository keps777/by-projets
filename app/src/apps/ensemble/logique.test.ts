import { describe, expect, it } from 'vitest';
import { anneau, aPorter, ceSoir, lettreSujet, liste, phraseAnneau, repere } from './logique.ts';
import { annee, exaucement, filtrer, numeroter, semaineDe, serie } from './cahier.ts';
import { avancement, creneaux, enCours, engagees, finPrevue, jourCourant, marquer, plage, serpent, sousTitre } from './projets.ts';
import { demande, grace, lienMessage } from './messages.ts';
import type { Page, Personne, ProjetChaine, ProjetJours, ProjetVeille, Seance, Sujet } from './modele.ts';

// 2026-12-22 est un mardi.
const MARDI = '2026-12-22';
const paul: Personne = { id: 'p', nom: 'Paul', cree: '2026-10-01', jour: 1, promesses: [] };
const sujet = (id: string, plus: Partial<Sujet> = {}): Sujet => ({ id, texte: id, pour: [], cree: '2026-12-01', prie: [], ...plus });
const seance = (jour: string, plus: Partial<Seance> = {}): Seance => ({ id: jour, jour, debut: 1230, secondes: 600, avec: ['p'], sujets: [], projets: [], ...plus });

describe('ce soir et ce qu’on porte', () => {
  it('trouve la personne du jour', () => {
    expect(ceSoir([paul], MARDI).map((p) => p.nom)).toEqual(['Paul']);
    expect(ceSoir([paul], '2026-12-23')).toEqual([]);
    expect(liste(['Paul', 'Sarah', 'Marc'])).toBe('Paul, Sarah et Marc');
  });
  it('met d’abord ses sujets, puis l’échéance, puis les plus oubliés ; ni priés du jour ni exaucés', () => {
    const l = [sujet('vieux', { prie: ['2026-12-01'] }), sujet('recent', { prie: ['2026-12-20'] }), sujet('echeance', { echeance: '2026-12-29' }),
      sujet('paul', { pour: ['p'] }), sujet('fait', { prie: [MARDI] }), sujet('oui', { exauce: MARDI })];
    expect(aPorter(l, ['p'], MARDI).map((s) => s.id)).toEqual(['paul', 'echeance', 'vieux', 'recent']);
  });
  it('donne le repère d’un sujet', () => {
    expect(repere(sujet('a', { echeance: '2026-12-29' }), MARDI)).toBe('J−7');
    expect(repere(sujet('a', { echeance: MARDI }), MARDI)).toBe('Aujourd’hui');
    expect(repere(sujet('a'), MARDI)).toBe('Nouveau');
    expect(repere(sujet('a', { prie: ['2026-12-02'] }), MARDI)).toBe('21 j');
  });
});

describe('l’anneau d’une personne', () => {
  const huit = ['10-27', '11-03', '11-10', '11-17', '11-24', '12-01', '12-15'].map((j) => seance(`2026-${j}`));
  it('compte 7 mardis sur 8, puis ce soir en rouge', () => {
    const a = anneau(paul, huit, MARDI);
    expect(a.parts).toHaveLength(9);
    expect(a.parts[8]).toBe('ici');
    expect([a.faits, a.sur]).toEqual([7, 8]);
    expect(phraseAnneau(a)).toBe('7 mardis sur 8, ensemble');
  });
  it('le lendemain, le mardi passé rejoint les huit et le suivant attend', () => {
    const a = anneau(paul, [...huit, seance(MARDI)], '2026-12-23');
    expect([a.parts[7], a.parts[8], a.faits]).toEqual(['plein', 'ici', 7]);
  });
  it('sans jour fixe, compte les semaines ; personne nouvelle : rien à reprocher', () => {
    const libre = { ...paul, jour: undefined, cree: MARDI };
    expect(phraseAnneau(anneau(libre, [], MARDI))).toBe('Première prière ensemble à venir');
    const a = anneau(libre, [seance('2026-12-16')], MARDI);
    expect(phraseAnneau(a)).toBe('1 semaine sur 1, ensemble');
  });
});

describe('cahier, exaucements, année', () => {
  const page = (id: string, jour: string, genre: Page['genre']): Page => ({ id, jour, heure: 0, genre, texte: id });
  it('numérote dans l’ordre d’écriture et filtre', () => {
    const p = numeroter([page('b', '2026-12-20', 'reponse'), page('a', '2026-12-12', 'parole'), page('c', '2026-12-21', 'image')]);
    expect(p.map((x) => [x.id, x.n])).toEqual([['c', 3], ['b', 2], ['a', 1]]);
    expect(filtrer(p, 'recu').map((x) => x.id)).toEqual(['c', 'a']);
    expect(filtrer(p, 'reponses').map((x) => x.id)).toEqual(['b']);
    expect(filtrer(p, 'pensees')).toEqual([]);
  });
  it('mesure le chemin d’un exaucement', () => {
    const s = sujet('s', { cree: '2026-11-09', exauce: '2026-12-19', prie: ['2026-11-10', '2026-12-18', '2026-12-25'] });
    const e = exaucement(s, [seance('2026-11-10', { sujets: ['s'], avec: ['p', 'q', 'r'] }), seance('2026-12-01', { avec: ['x'] })]);
    expect(e).toEqual({ jours: 40, fois: 2, a: 4 });
  });
  it('range l’année en 52 semaines et compte les jours de suite', () => {
    expect([semaineDe('2026-01-01'), semaineDe('2026-12-31')]).toEqual([0, 51]);
    const a = annee([seance('2026-01-01'), seance('2026-01-01', { id: 'bis' }), seance('2025-01-01')], '2026');
    expect(a[0]).toEqual({ jours: 1, secondes: 1200 });
    expect(serie(new Set(['2026-12-20', '2026-12-21']), MARDI)).toBe(2);
    expect(serie(new Set(['2026-12-19']), MARDI)).toBe(0);
  });
});

describe('projets', () => {
  const base = { id: 'x', nom: 'Pour Marc', cree: '2026-12-06', avec: ['p'] };
  const jours: ProjetJours = { ...base, type: 'jours', jours: 21, faits: Array.from({ length: 16 }, (_, i) => `2026-12-${String(i + 6).padStart(2, '0')}`), signes: [] };
  const chaine: ProjetChaine = { ...base, type: 'chaine', debut: '2026-12-28', heure: 22, heures: 4, prises: { 0: { qui: 'Moi', priee: true }, 2: { qui: 'Sarah', priee: false } } };
  const veille: ProjetVeille = { ...base, type: 'veille', jour: '2026-12-31', de: '22:00', a: '01:00', invites: [{ nom: 'Paul', oui: true }, { nom: 'David', oui: false }] };

  it('avance d’un jour par jour prié, jamais deux', () => {
    expect(jourCourant(jours, MARDI)).toBe(17);
    expect(marquer(marquer(jours, MARDI), MARDI).faits).toHaveLength(17);
    expect(finPrevue(jours, MARDI)).toBe('fin samedi');
    expect(sousTitre(jours, MARDI)).toBe('Jour 17 · fin samedi');
    expect(avancement(jours)).toEqual({ fait: 16, sur: 21 });
  });
  it('dessine le serpent : une ligne sur deux à l’envers', () => {
    const s = serpent(16);
    expect([s[6].col, s[7].col, s[13].col, s[14].col]).toEqual([6, 6, 0, 0]);
  });
  it('déroule la chaîne après minuit', () => {
    expect(creneaux(chaine).map((c) => `${c.jour} ${c.heure}`)).toEqual(['2026-12-28 22', '2026-12-28 23', '2026-12-29 0', '2026-12-29 1']);
    expect(avancement(chaine)).toEqual({ fait: 2, sur: 4 });
    expect(enCours(chaine, '2026-12-29')).toBe(true);
    expect(enCours(chaine, '2026-12-30')).toBe(false);
    expect(demande(chaine)).toContain('23 h');
  });
  it('garde la veille de nuit jusqu’au lendemain', () => {
    expect(plage(veille)).toBe('22 h à 1 h');
    expect(plage({ ...veille, a: '00:00' })).toBe('22 h à minuit');
    expect([lettreSujet('La mère de Paul'), lettreSujet('Le visa', 'Sarah'), lettreSujet('L’emploi')]).toEqual(['M', 'S', 'E']);
    expect(avancement(veille)).toEqual({ fait: 1, sur: 2 });
    expect([enCours(veille, '2027-01-01'), enCours(veille, '2027-01-02')]).toEqual([true, false]);
  });
  it('compte les personnes engagées sans doublon ni moi', () => {
    expect(engagees([jours, chaine, veille], (id) => (id === 'p' ? 'Paul' : undefined))).toBe(3);
  });
  it('prépare des messages, sans envoyer', () => {
    expect(grace(sujet('s', { texte: 'Le stage', reponse: 'C’est oui' }))).toBe('Rendons grâce : « Le stage » est exaucé.\n« C’est oui »');
    expect(lienMessage('a b', '+1 514 555 0100')).toBe('https://wa.me/15145550100?text=a%20b');
    expect(lienMessage('a', '')).toBe('https://wa.me/?text=a');
  });
});
