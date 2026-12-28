// Les écritures d'« Assemblée de maison » : de la préparation à la rencontre gardée, et la suppression.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { horloge } from '../../data/temps.svelte.ts';
import { accueillir, ajouterPersonne, ajouterSujet, exaucer, garderReglage, modifierPersonne, modifierRencontre, multiplier, noterPassee, personnes, preparer, presence, reglage, rencontre, rencontres, sauter, sujets, supprimerPersonne, supprimerRencontre, terminer } from './depot.ts';
import { aRappeler, prochaine } from './logique.ts';

const a = (iso: string) => { vi.setSystemTime(new Date(iso)); horloge.maintenant = Date.now(); };
const suivante = () => prochaine(reglage(), rencontres(), '2027-01-01')!;
const fixer = () => garderReglage({ nom: 'Béthel', debut: '2027-01-01', heure: '19:00', lieu: 'Chez moi', semaines: 1 });

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  a('2027-01-01T18:00:00-05:00');
});
afterEach(() => { vi.useRealTimers(); });

describe('vivre une rencontre', () => {
  it('démarre vide', () => {
    expect(reglage()).toBeNull();
    expect([rencontres(), personnes(), sujets()]).toEqual([[], [], []]);
  });
  it('prépare une seule fois, marque les présences, accueille un nouveau et garde la rencontre', () => {
    fixer();
    const sam = ajouterPersonne({ prenom: ' Sam ', etape: 'membre', pas: '' });
    const lea = ajouterPersonne({ prenom: 'Léa', etape: 'membre', pas: '' });
    const id = preparer(suivante());
    expect(preparer(suivante())).toBe(id);
    presence(id, sam);
    accueillir(id, 'Noé');
    accueillir(id, '  ');
    terminer(id);
    expect(rencontre(id)).toMatchObject({ tenue: true, jour: '2027-01-01' });
    expect(rencontre(id)!.presents).toHaveLength(2);
    expect(rencontre(id)!.nouveaux).toHaveLength(1);
    expect(personnes().find((p) => p.prenom === 'Noé')!.etape).toBe('nouveau');
    expect(aRappeler(personnes(), rencontres()).map((x) => x.personne.id)).toEqual([lea]);
    expect(suivante().jour).toBe('2027-01-08');
    // Rien au rapport : aucune saisie.
    expect(magasin.lignes.saisies).toHaveLength(0);
  });
  it('vécue en avance, elle prend la date du jour ; « pas cette fois » passe à la suivante', () => {
    fixer();
    a('2026-12-30T18:00:00-05:00');
    const id = preparer(suivante());
    terminer(id);
    expect(rencontre(id)).toMatchObject({ jour: '2026-12-30', prevu: '2027-01-01' });
    sauter(prochaine(reglage(), rencontres(), '2026-12-30')!);
    expect(prochaine(reglage(), rencontres(), '2026-12-30')!.jour).toBe('2027-01-15');
  });
  it('note une rencontre passée une seule fois', () => {
    fixer();
    const id = noterPassee('2026-12-25');
    expect(noterPassee('2026-12-25')).toBe(id);
    expect(rencontres()).toHaveLength(1);
    expect(rencontre(id)).toMatchObject({ tenue: true, lieu: 'Chez moi' });
    supprimerRencontre(id);
    expect(rencontres()).toHaveLength(0);
  });
});

describe('suppression et réglages', () => {
  it('supprimer quelqu’un retire son nom mais garde les comptes des rencontres tenues', () => {
    fixer();
    const sam = ajouterPersonne({ prenom: 'Sam', etape: 'anime', pas: 'Animer la Parole' });
    const tenue = preparer(suivante());
    presence(tenue, sam);
    terminer(tenue);
    const prete = preparer(suivante());
    presence(prete, sam);
    multiplier({ animateur: sam, lieu: 'Chez Sam' });
    supprimerPersonne(sam);
    expect(personnes()).toHaveLength(0);
    expect(rencontre(tenue)!.presents).toEqual([sam]);
    expect(rencontre(prete)!.presents).toEqual([]);
    expect(reglage()!.multiplication).toMatchObject({ animateur: '', lieu: 'Chez Sam' });
  });
  it('un prénom corrigé suit dans le programme à venir', () => {
    fixer();
    const sam = ajouterPersonne({ prenom: 'Sam', etape: 'membre', pas: '' });
    const id = preparer(suivante());
    modifierRencontre(id, { programme: rencontre(id)!.programme.map((m) => ({ ...m, qui: 'Sam' })) });
    modifierPersonne(sam, { prenom: 'Samuel' });
    expect(rencontre(id)!.programme[0].qui).toBe('Samuel');
    supprimerPersonne(sam);
    expect(rencontre(id)!.programme[0].qui).toBe('');
  });
  it('changer le jour garde l’objectif de multiplication', () => {
    fixer();
    multiplier({ lieu: 'Chez Paul' });
    fixer();
    expect(reglage()!.multiplication.lieu).toBe('Chez Paul');
  });
  it('coche et décoche un sujet exaucé', () => {
    ajouterSujet('  Le travail de Sam ');
    ajouterSujet(' ');
    const [s] = sujets();
    expect(s).toMatchObject({ texte: 'Le travail de Sam', exauce: null });
    exaucer(s.id);
    expect(sujets()[0].exauce).toBe('2027-01-01');
    exaucer(s.id);
    expect(sujets()[0].exauce).toBeNull();
  });
});
