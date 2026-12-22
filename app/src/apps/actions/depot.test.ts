import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { tempsParJour } from '../commun/donnees.ts';
import { action, actions, ajouterMembre, campagnes, changer, creerAction, enregistrerCampagne, enregistrerRapport, membres, supprimerAction, supprimerCampagne, supprimerMembre, terminerSortie } from './depot.ts';
import type { Saisie } from './modele.ts';

const saisie: Saisie = { genre: 'campus', nom: 'Essai', jour: '2026-12-22', debut: 600, fin: 660, lieu: '', rdv: '', objectif: '', campagne: null };
const rapport = { le: '2026-12-22', humeur: null, retenir: '', compter: true, minutes: 60, personnes: 3, ames: 1 };
const total = (code: string, cle: string) => {
  const projet = magasin.lignes.points_rapport.find((p) => p.code === code)?.projet_id;
  const ids = new Set(magasin.lignes.saisies.filter((s) => s.projet_id === projet).map((s) => s.id));
  return magasin.lignes.saisie_valeurs.filter((v) => v.cle === cle && ids.has(v.saisie_id)).reduce((t, v) => t + Number(v.valeur_num), 0);
};

beforeEach(async () => {
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  for (const code of ['EVANG', 'ÂMES']) magasin.ecrire('points_rapport', { id: nouvelId(), code, libelle: code, projet_id: nouvelId(), mesures: [], ordre: 0, actif: true });
});

describe('rapport d’une action', () => {
  it('va aux points EVANG et ÂMES, se corrige sans doubler et part avec l’action', () => {
    const id = creerAction(saisie);
    const nombres = { conversations: 14, decisions: 2, contacts: 5 };
    enregistrerRapport(id, nombres, rapport);
    enregistrerRapport(id, nombres, { ...rapport, minutes: 90 });
    expect([tempsParJour('EVANG').get('2026-12-22'), total('EVANG', 'nombre:personnes'), total('ÂMES', 'nombre:ames')]).toEqual([5400, 3, 1]);
    expect(action(id)?.direct.conversations).toBe(14);
    supprimerAction(id);
    expect([actions().length, tempsParJour('EVANG').get('2026-12-22') ?? 0, total('ÂMES', 'nombre:ames')]).toEqual([0, 0, 0]);
  });
  it('décoché, n’écrit rien ; arrête le direct resté ouvert', () => {
    const id = creerAction(saisie);
    changer(id, (a) => ({ ...a, direct: { ...a.direct, debut: 1 } }));
    enregistrerRapport(id, { conversations: 1, decisions: 0, contacts: 0 }, { ...rapport, compter: false }, 99);
    expect(magasin.lignes.saisies).toHaveLength(0);
    expect(action(id)?.direct.fin).toBe(99);
  });
});

describe('date d’une sortie', () => {
  it('devient celle où elle a eu lieu, au direct comme au rapport', () => {
    const id = creerAction({ ...saisie, jour: '2026-12-30' });
    const debut = Date.parse('2026-12-22T17:00:00Z');
    changer(id, (a) => ({ ...a, direct: { ...a.direct, debut } }));
    terminerSortie(id, debut + 3_600_000);
    expect(action(id)?.jour).toBe('2026-12-22');
    enregistrerRapport(id, { conversations: 0, decisions: 0, contacts: 0 }, rapport);
    expect(tempsParJour('EVANG').get('2026-12-22')).toBe(3600);
  });
});

describe('équipe et campagnes', () => {
  it('supprimer un équipier l’efface partout', () => {
    const m = ajouterMembre(' A ', 'Prière')!;
    const id = creerAction(saisie);
    changer(id, (a) => ({ ...a, equipe: [{ m, role: 'Prière' }], binomes: [{ id: 'b', lieu: '', membres: [m, 'moi'] }], liste: a.liste.map((x) => ({ ...x, qui: m })) }));
    supprimerMembre(m);
    expect(membres()).toEqual([]);
    expect(action(id)).toMatchObject({ equipe: [], binomes: [{ membres: ['moi'] }] });
    expect(action(id)?.liste.every((x) => x.qui === null)).toBe(true);
  });
  it('supprimer une campagne garde ses actions', () => {
    const c = enregistrerCampagne({ nom: 'Été', debut: null, fin: null });
    const id = creerAction({ ...saisie, campagne: c });
    supprimerCampagne(c);
    expect(campagnes()).toEqual([]);
    expect(action(id)?.campagne).toBeNull();
  });
});
