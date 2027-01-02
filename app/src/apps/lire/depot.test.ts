// Les écritures de « Dévorer » doivent donner au rapport exactement ce que donne Rapports.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { itemsDesLivres } from '@core/rapport.ts';
import { cleDuLivre } from '@core/lignes.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { valeursDuProjet } from '../../data/requetes.ts';
import { pointParCode } from '../commun/donnees.ts';
import { ajouterNoteLecture, ajouterPages, ajouterProjet, ajouterSouhait, commencerNouveau, commencerSouhait, corrigerPage, lecture, mettreDeCote, noterActe, notesDuLivre, relireDepuisLeDebut } from './depot.ts';
import { mediasCites } from '../../data/actions/notes.ts';

const projet = () => pointParCode('CL')!.projet_id!;
const ligne = (jour: string) => itemsDesLivres(pointParCode('CL')!.livres, valeursDuProjet(projet()), jour, jour).map((i) => [i.titre, i.livre!.cumul, i.livre!.periode]);

beforeEach(async () => {
  await magasin.fermer();
  await magasin.ouvrir(nouvelId());
  magasin.ecrire('points_rapport', { id: nouvelId(), code: 'CL', libelle: 'Littérature chrétienne', projet_id: nouvelId(), mesures: [{ cle: 'nombre:pages', sous_projet_id: null }, { cle: 'temps', sous_projet_id: null }], ordre: 0, actif: true });
});

describe('livres au point CL', () => {
  it('un livre ajouté et ses pages apparaissent dans la ligne du rapport', () => {
    const id = commencerNouveau({ titre: 'Un livre', auteur: 'ZTF', total: 66, depart: 40, pourquoi: 'Pour aimer.' })!;
    ajouterPages(id, 5, '2026-12-22');
    expect(ligne('2026-12-22')).toEqual([['Un livre', 45, 5]]);
    const l = lecture();
    expect(l.livres[0]).toMatchObject({ page: 45, statut: 'encours', dernier: '2026-12-22', fiche: { pourquoi: 'Pour aimer.' } });
    expect(valeursDuProjet(projet()).some((v) => v.cle === cleDuLivre(id) && v.valeur === 5)).toBe(true);
  });

  it('corriger la page : vers le haut ou le bas, le rapport suit', () => {
    const id = commencerNouveau({ titre: 'L', total: 100, depart: 10 })!;
    corrigerPage(lecture().livres[0], 30, '2026-12-22', true);
    expect(ligne('2026-12-22')).toEqual([['L', 30, 20]]);
    corrigerPage(lecture().livres[0], 25, '2026-12-22', true);
    expect(ligne('2026-12-22')).toEqual([['L', 25, 15]]);
    corrigerPage(lecture().livres[0], 4, '2026-12-22', true);
    expect(lecture().livres.find((b) => b.id === id)!.page).toBe(4);
    corrigerPage(lecture().livres[0], 50, '2026-12-22', false);
    expect(ligne('2026-12-22')).toEqual([['L', 50, 0]]);
  });

  it('un livre « à lire » reste hors du rapport jusqu’à son début ; son projet le suit', () => {
    ajouterSouhait({ titre: 'Plus tard', auteur: 'A', total: 80, pourquoi: '' }, '2026-12-22');
    const s = lecture().souhaits[0];
    ajouterProjet({ titre: 'P', but: '', semaines: 1, debut: '2026-12-22', livres: [s.id, null] });
    expect(pointParCode('CL')!.livres ?? []).toHaveLength(0);
    const id = commencerSouhait(s)!;
    const l = lecture();
    expect(l.souhaits).toHaveLength(0);
    expect(l.projets[0].livres).toEqual([id, null]);
    expect(ligne('2026-12-22')).toEqual([['Plus tard', 0, 0]]);
    mettreDeCote(id);
    expect(lecture().livres[0].statut).toBe('cote');
  });

  it('relire ouvre un nouveau suivi et garde les notes de la première lecture', () => {
    const id = commencerNouveau({ titre: 'R', total: 20, depart: 20 })!;
    ajouterNoteLecture({ livre: id, type: 'citation', texte: 'Une phrase', page: 3 }, '2026-12-22');
    noterActe(id, 'Agir', '2026-12-22');
    noterActe(id, 'Agir mieux', '2026-12-22');
    const nouveau = relireDepuisLeDebut(lecture().livres[0])!;
    const l = lecture();
    expect(l.livres).toHaveLength(2);
    expect(notesDuLivre(l, nouveau).map((n) => n.texte).sort()).toEqual(['Agir mieux', 'Une phrase']);
  });
});

describe('les photos des notes', () => {
  it('une note peut n’être qu’une photo, et le ménage des médias la garde', () => {
    expect(ajouterNoteLecture({ livre: null, type: 'idee', texte: '  ' }, '2026-12-22')).toBeNull();
    expect(ajouterNoteLecture({ livre: null, type: 'idee', texte: '', photos: ['photo-1', 'photo-2'] }, '2026-12-22')).not.toBeNull();
    expect(lecture().notes[0].photos).toEqual(['photo-1', 'photo-2']);
    expect([...mediasCites()].sort()).toEqual(['photo-1', 'photo-2']);
  });
});

describe('la séance', () => {
  it('écrit une seule saisie (temps + pages du livre) au point CL, comme Rapports', async () => {
    const { seance } = await import('./seance.svelte.ts');
    const id = commencerNouveau({ titre: 'S', total: 66, depart: 45 })!;
    seance.demarrer(id);
    const avant = magasin.lignes.saisies.length;
    const jour = lecture().seances.at(-1)?.jour;
    expect(jour).toBeUndefined();
    expect(seance.enregistrer({ secondes: 1200, pages: 13 })).toBe(true);
    expect(magasin.lignes.saisies).toHaveLength(avant + 1);
    const saisie = magasin.lignes.saisies.at(-1)!;
    expect(saisie).toMatchObject({ projet_id: projet(), source: 'minuteur' });
    const valeurs = magasin.lignes.saisie_valeurs.filter((v) => v.saisie_id === saisie.id).map((v) => [v.cle, Number(v.valeur_num)]).sort();
    expect(valeurs).toEqual([[cleDuLivre(id), 13], ['temps', 1200]]);
    expect(ligne(saisie.jour)).toEqual([['S', 58, 13]]);
    expect(seance.etat).toBeNull();
  });
});
