import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { tempsParJour } from '../commun/donnees.ts';
import * as m from './magasin.svelte.ts';
import { creer, type Element } from './tours.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

const relier = () => magasin.ecrire('points_rapport', { id: nouvelId(), code: 'PWO', libelle: 'Prière avec d’autres', projet_id: nouvelId(), mesures: [], ordre: 0, actif: true });
const priere = (elements: Element[], avec: string[] = []) => creer({ id: nouvelId(), jour: '2026-12-22', debut: 1230, avec, noms: [], tourMin: 5, elements }, 0);

describe('une prière ensemble', () => {
  it('note le temps au point PWO une seule fois, marque les sujets atteints et avance le projet', () => {
    relier();
    const s1 = m.ajouterSujet('Un')!, s2 = m.ajouterSujet('Deux')!;
    m.ecrireProjet({ id: 'p', type: 'jours', nom: '7 jours', cree: '2026-12-22', avec: [], jours: 7, faits: [], signes: [] });
    const d = priere([{ cle: 'p', titre: '7 jours', point: '', projet: 'p' }, { cle: 'a', titre: 'Un', point: '', sujet: s1.id }]);
    const atteint = priere([{ cle: 'a', titre: 'Un', point: '', sujet: s1.id }, { cle: 'b', titre: 'Deux', point: '', sujet: s2.id }]);
    const premiere = m.terminer({ ...d, vu: 1 }, 600_000)!;
    expect(premiere.secondes).toBe(600);
    expect(premiere.saisie).toBeTruthy();
    // Rejouer le même « Amen » n'ajoute rien.
    m.terminer({ ...d, vu: 1 }, 900_000);
    m.noterTemps(premiere);
    expect(tempsParJour('PWO').get('2026-12-22')).toBe(600);
    expect(m.seances()).toHaveLength(1);
    expect(m.projets()[0]).toMatchObject({ faits: ['2026-12-22'] });
    m.terminer(atteint, 60_000);
    expect(m.sujets().find((x) => x.id === s2.id)!.prie).toEqual([]);
    expect(m.sujets().find((x) => x.id === s1.id)!.prie).toEqual(['2026-12-22']);
  });

  it('ne note rien sous 30 secondes', () => {
    relier();
    expect(m.terminer(priere([]), 20_000)).toBeNull();
    expect(m.seances()).toHaveLength(0);
    expect(tempsParJour('PWO').size).toBe(0);
  });

  it('sans point PWO, garde la séance ; le temps se note ensuite, se corrige et se retire', () => {
    const s = m.terminer(priere([]), 600_000)!;
    expect(s.saisie).toBeUndefined();
    relier();
    expect(m.noterTemps(s)).toBe(true);
    expect(m.noterTemps(s)).toBe(true);
    expect(tempsParJour('PWO').get('2026-12-22')).toBe(600);
    m.corrigerTemps(m.seance(s.id)!, 1200);
    expect(tempsParJour('PWO').get('2026-12-22')).toBe(1200);
    m.retirerSeance(m.seance(s.id)!);
    expect(m.seances()).toHaveLength(0);
    expect(tempsParJour('PWO').size).toBe(0);
  });

  it('supprimer une personne la retire des sujets et des projets, qui restent', () => {
    const p = m.ajouterPersonne('Paul')!;
    m.ajouterSujet('La paix', { pour: [p.id] });
    m.ecrireProjet({ id: 'v', type: 'veille', nom: 'Veille', cree: '2026-12-22', avec: [p.id], jour: '2026-12-31', de: '22:00', a: '01:00', invites: [] });
    m.retirerPersonne(p.id);
    expect(m.personnes()).toHaveLength(0);
    expect(m.sujets()[0].pour).toEqual([]);
    expect(m.projets()[0].avec).toEqual([]);
  });
});
