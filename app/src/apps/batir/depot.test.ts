import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { estDeLivre } from '../../data/actions/livres.ts';
import { aujourdhui } from '../../data/temps.svelte.ts';
import { enregistrerSession } from '../../screens/rapports/session.ts';
import * as d from './depot.ts';
import * as b from './magasin.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); b.choisir(b.PREMIERE); });

describe('le lien d’une personne', () => {
  it('est absent pour les fiches d’avant, qui restent lisibles', () => {
    b.ecrirePrenom('Silas');
    b.poserGeste('un mot');
    expect(b.genre()).toBeUndefined();
    expect(b.personnes()).toEqual([{ id: b.PREMIERE, prenom: 'Silas', genre: undefined }]);
  });
  it('se choisit à la création, se change, et le prénom ne l’efface pas', () => {
    const id = b.ajouterPersonne('Barnabé', 'dirigeant');
    b.choisir(id);
    expect(b.genre()).toBe('dirigeant');
    b.ecrireProfil({ tel: '+1 555 010 0000' });
    b.ecrirePrenom('Le Fr Barnabé');
    expect([b.genre(), b.telephone()]).toEqual(['dirigeant', '+1 555 010 0000']);
    b.ecrireProfil({ genre: 'codisciple' });
    expect(b.personnes()[0]).toMatchObject({ prenom: 'Le Fr Barnabé', genre: 'codisciple' });
    b.ecrireProfil({ genre: undefined });
    expect(b.genre()).toBeUndefined();
  });
  it('commence vide : ni date, ni page, ni but, ni limite, ni étape', () => {
    b.choisir(b.ajouterPersonne('Abigaïl', 'compagne'));
    expect(d.mariage().cible).toBeUndefined();
    expect([d.livre('moi'), d.livre('elle')]).toEqual([null, null]);
    expect([d.buts.tous(), d.limites.tous(), d.etapes.tous(), d.lettres.tous(), d.sujets.tous()].map((l) => l.length)).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('ce que chaque lien garde', () => {
  it('reste à sa personne, hors du Carnet, et part avec elle', () => {
    const un = b.ajouterPersonne('Barnabé', 'dirigeant'), deux = b.ajouterPersonne('Silas', 'codisciple');
    b.choisir(un);
    d.ajouterConsigne('Jeûner');
    b.choisir(deux);
    expect(d.consignes.tous()).toHaveLength(0);
    d.basculerEchange();
    expect(magasin.lignes.notes.every((n) => estDeLivre(n))).toBe(true);
    b.toutEffacer();
    b.choisir(un);
    expect(d.consignes.tous()).toHaveLength(1);
    expect(b.personnes().map((p) => p.prenom)).toEqual(['Barnabé']);
  });
  it('pose une pierre pour la prière du jour, la consigne faite et le défi relevé', () => {
    d.prier('Sa force');
    const id = d.ajouterConsigne('Écrire');
    d.cocherConsigne(id);
    d.defis.garder({ id: 'lundi', texte: 'Témoigner', cible: 1, moi: 1, lui: 0, releve: aujourdhui() });
    expect(b.pierres().map((p) => p.genre).sort()).toEqual(['consigne', 'defi', 'priere']);
    d.cocherConsigne(id);
    d.annulerPriere();
    expect(b.pierres().map((p) => p.genre)).toEqual(['defi']);
  });
  it('coche un sujet pour aujourd’hui et note qu’il a prié', () => {
    d.ajouterSujet(' Sa famille ', 'eux');
    d.ajouterSujet('Mon réveil', 'moi');
    const [lui, moi] = ['eux', 'moi'].map((pour) => d.sujets.tous().find((s) => s.pour === pour)!);
    d.porter(lui.id);
    expect(d.priee(aujourdhui())?.texte).toBe('Sa famille');
    d.porter(lui.id);
    expect(d.priee(aujourdhui())).toBeNull();
    d.noterSaPriere(moi.id);
    expect(d.sujets.un(moi.id)?.luiAPrie).toBe(aujourdhui());
    d.noterSaPriere(moi.id);
    expect(d.sujets.un(moi.id)?.luiAPrie).toBeUndefined();
  });
  it('fait d’une parole une consigne, une seule fois', () => {
    d.dits.garder({ id: 'p', texte: 'Finis ce que tu commences', jour: aujourdhui() });
    d.enFaireUneConsigne('p');
    d.enFaireUneConsigne('p');
    expect(d.consignes.tous().map((c) => c.texte)).toEqual(['Finis ce que tu commences']);
  });
  it('lit le point de la semaine dans ce que la suite a enregistré', () => {
    expect(d.sources()).toEqual({ rdqd: null, rencontres: [], priere: null, ames: null });
    const projet = nouvelId();
    magasin.ecrire('points_rapport', { id: nouvelId(), code: 'PA', libelle: 'Prière seule', projet_id: projet, mesures: [{ cle: 'temps', sous_projet_id: null }], ordre: 0, actif: true });
    magasin.ecrire('points_rapport', { id: nouvelId(), code: 'ÂMES', libelle: 'Âmes', projet_id: null, mesures: [], ordre: 1, actif: true });
    enregistrerSession(projet, aujourdhui(), 900);
    const s = d.sources();
    expect(s.priere).toEqual([expect.objectContaining({ cle: 'temps', valeur: 900, jour: aujourdhui() })]);
    expect(s.ames).toBeNull();
  });
  it('garde la page, la date visée et les étapes dans l’ordre', () => {
    d.ecrirePage('moi', 7);
    d.viser('2029-09');
    d.ajouterEtape('Prier');
    d.ajouterEtape('Demander conseil');
    expect([d.livre('moi')?.page, d.mariage().cible, d.etapesEnOrdre().map((e) => e.texte)]).toEqual([7, '2029-09', ['Prier', 'Demander conseil']]);
    d.viser('');
    expect(d.mariage().cible).toBeUndefined();
  });
});
